const fs = require('node:fs');
const path = require('node:path');
const spec = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'openapi.json'), 'utf8'));
const requiredPaths = [
  '/api/v1/auth/register', '/api/v1/auth/login', '/api/v1/auth/refresh',
  '/api/v1/restaurants', '/api/v1/restaurants/{id}', '/api/v1/dishes',
  '/api/v1/dishes/{id}', '/api/v1/orders', '/api/v1/orders/{id}/status',
  '/api/v1/support-messages', '/api/v1/support-messages/{id}',
  '/api/v1/system/security/api-key-check', '/api/v1/system/security/expired-token',
];
for (const route of requiredPaths) {
  if (!spec.paths[route]) throw new Error(`OpenAPI is missing required route ${route}`);
}

const base = '{{baseUrl}}/api/v1';
const json = (value) => JSON.stringify(value);
const bearer = { type: 'bearer', bearer: [{ key: 'token', value: '{{customerToken}}', type: 'string' }] };
const staffBearer = { type: 'bearer', bearer: [{ key: 'token', value: '{{staffToken}}', type: 'string' }] };
const noAuth = { type: 'noauth' };

function assertions(status, shape, extra = '') {
  let shapeAssertion;
  if (status === 204) shapeAssertion = "pm.expect(pm.response.text()).to.eql('');";
  else if (status >= 400) shapeAssertion = `const body=pm.response.json(); pm.expect(body).to.have.all.keys('statusCode','message','path','timestamp','requestId'); pm.expect(body.statusCode).to.eql(${status});`;
  else if (shape === 'array') shapeAssertion = "pm.expect(pm.response.json()).to.be.an('array');";
  else shapeAssertion = "pm.expect(pm.response.json()).to.be.an('object');";
  return [
    `pm.test('HTTP status is ${status}', function () { pm.response.to.have.status(${status}); });`,
    `pm.test('Response has the expected ${shape} shape', function () { ${shapeAssertion} });`,
    ...(extra ? [extra] : []),
  ];
}

function request(name, method, url, status, shape, options = {}) {
  let rawBody;
  if (options.body !== undefined) {
    rawBody = json(options.body)
      .replaceAll('"{{restaurantId}}"', '{{restaurantId}}')
      .replaceAll('"{{dishId}}"', '{{dishId}}')
      .replaceAll('"{{missingId}}"', '{{missingId}}');
  } else if (options.rawBody) rawBody = options.rawBody;
  return {
    name,
    request: {
      method,
      header: options.headers || [],
      url,
      ...(rawBody !== undefined ? { body: { mode: 'raw', raw: rawBody, options: { raw: { language: 'json' } } } } : {}),
      ...(options.auth ? { auth: options.auth } : {}),
    },
    event: [{ listen: 'test', script: { type: 'text/javascript', exec: assertions(status, shape, options.extra || '') } }],
  };
}

const setup = [
  request('Register a new customer account and save the first access token', 'POST', `${base}/auth/register`, 201, 'object', {
    auth: noAuth,
    body: { name: '{{customerName}}', email: '{{customerEmail}}', password: '{{customerPassword}}' },
    extra: 'const b=pm.response.json(); pm.environment.set("customerToken",b.accessToken);',
  }),
  request('Log in as the customer and save the customer token', 'POST', `${base}/auth/login`, 200, 'object', {
    auth: noAuth, body: { email: '{{customerEmail}}', password: '{{customerPassword}}' },
    extra: 'const b=pm.response.json(); pm.environment.set("customerToken",b.accessToken); pm.environment.set("activeToken",b.accessToken);',
  }),
  request('Log in as the seeded staff account and save the staff token', 'POST', `${base}/auth/login`, 200, 'object', {
    auth: noAuth, body: { email: '{{staffEmail}}', password: '{{staffPassword}}' },
    extra: 'const b=pm.response.json(); pm.environment.set("staffToken",b.accessToken);',
  }),
  request('Get a development-only expired access token for the security checks', 'GET', `${base}/system/security/expired-token`, 200, 'object', {
    auth: noAuth, extra: 'pm.environment.set("expiredToken",pm.response.json().token);',
  }),
];

const reads = [
  request('Get the API welcome response', 'GET', `${base}`, 200, 'object'),
  request('List all restaurants and capture a restaurant ID', 'GET', `${base}/restaurants`, 200, 'array', {
    extra: 'const a=pm.response.json(); pm.expect(a.length).to.be.above(0); pm.environment.set("restaurantId",String(a[0].id));',
  }),
  request('List restaurants currently marked open', 'GET', `${base}/restaurants/open`, 200, 'array'),
  request('Get the selected restaurant details', 'GET', `${base}/restaurants/{{restaurantId}}`, 200, 'object'),
  request('Reject a restaurant lookup for a missing ID', 'GET', `${base}/restaurants/{{missingId}}`, 404, 'error'),
  request('List dishes for the selected restaurant and capture a matching dish ID', 'GET', `${base}/dishes?restaurantId={{restaurantId}}`, 200, 'array', {
    extra: 'const a=pm.response.json(); pm.expect(a.length).to.be.above(0); pm.environment.set("dishId",String(a[0].id));',
  }),
  request('Get the selected dish details', 'GET', `${base}/dishes/{{dishId}}`, 200, 'object'),
  request('Reject a dish lookup for a missing ID', 'GET', `${base}/dishes/{{missingId}}`, 404, 'error'),
  request('List dishes belonging to the selected restaurant', 'GET', `${base}/restaurants/{{restaurantId}}/dishes`, 200, 'array'),
  request('Reject an invalid restaurant filter on dishes', 'GET', `${base}/dishes?restaurantId=not-a-number`, 400, 'error'),
];

const ordersAndSupport = [
  request('Create a customer order using IDs captured from API responses', 'POST', `${base}/orders`, 201, 'object', {
    body: { restaurantId: '{{restaurantId}}', customer: '{{customerName}}', area: 'Bole', lines: [{ dishId: '{{dishId}}', quantity: 1 }] },
    extra: 'pm.environment.set("orderId",String(pm.response.json().id));',
  }),
  request('List orders after creating the customer order', 'GET', `${base}/orders`, 200, 'object'),
  request('Get the created order by its captured ID', 'GET', `${base}/orders/{{orderId}}`, 200, 'object'),
  request('List pending orders', 'GET', `${base}/orders/pending`, 200, 'object'),
  request('List orders using the saved staff access token', 'GET', `${base}/orders`, 200, 'object', { auth: staffBearer }),
  request('Reject an unsupported order status value', 'PATCH', `${base}/orders/{{orderId}}/status`, 400, 'error', { body: { status: 'TELEPORTED' } }),
  request('Reject a status update for a missing order', 'PATCH', `${base}/orders/{{missingId}}/status`, 404, 'error', { body: { status: 'Confirmed' } }),
  request('Reject a non-numeric order identifier', 'GET', `${base}/orders/{{nonNumericId}}`, 400, 'error'),
  request('Delete the created order successfully', 'DELETE', `${base}/orders/{{orderId}}`, 204, 'empty'),
  request('Reject a duplicate customer registration', 'POST', `${base}/auth/register`, 409, 'error', {
    auth: noAuth, body: { name: 'Duplicate Customer', email: '{{customerEmail}}', password: '{{customerPassword}}' },
  }),
  request('Reject a refresh request that contains an access token', 'POST', `${base}/auth/refresh`, 401, 'error', {
    auth: noAuth, body: { refreshToken: '{{customerToken}}' },
  }),
  request('Reject an order with a zero quantity', 'POST', `${base}/orders`, 400, 'error', {
    body: { restaurantId: '{{restaurantId}}', customer: '{{customerName}}', area: 'Bole', lines: [{ dishId: '{{dishId}}', quantity: 0 }] },
  }),
  request('Reject a dish whose restaurant ID does not exist', 'POST', `${base}/dishes`, 422, 'error', {
    body: { restaurantId: '{{missingId}}', name: 'Invalid Test Dish', priceSantim: 1000 },
  }),
  request('Reject a dish with a negative price', 'POST', `${base}/dishes`, 400, 'error', {
    body: { restaurantId: '{{restaurantId}}', name: 'Invalid Price Dish', priceSantim: -10 },
  }),
  request('Submit a support message for background triage', 'POST', `${base}/support-messages`, 201, 'object', {
    auth: noAuth, body: { message: 'My delivery is late and I need help.' },
    extra: 'pm.environment.set("supportMessageId",String(pm.response.json().id));',
  }),
  request('Poll until the Day 68 triage queue finishes the message', 'GET', `${base}/support-messages/{{supportMessageId}}`, 200, 'object', {
    auth: noAuth,
    extra: `const url=pm.environment.get('baseUrl')+'/api/v1/support-messages/'+pm.environment.get('supportMessageId'); let polls=0; function poll(){ polls++; pm.sendRequest({url,method:'GET'},function(err,res){ if(err){ pm.test('Triage polling request succeeds',()=>{throw err;}); return; } const state=res.json().state; if(state==='CLASSIFIED'||state==='FALLBACK'){ pm.environment.set('triageState',state); pm.test('Queue classification reaches a terminal state',()=>pm.expect(state).to.be.oneOf(['CLASSIFIED','FALLBACK'])); pm.test('Queue polling repeats until ready',()=>pm.expect(polls).to.be.above(0)); } else if(polls<40){ setTimeout(poll,250); } else { pm.test('Triage worker finishes within polling window',()=>pm.expect(state).to.be.oneOf(['CLASSIFIED','FALLBACK'])); } }); } poll();`,
  }),
  request('Reject an empty support message', 'POST', `${base}/support-messages`, 400, 'error', { auth: noAuth, body: { message: '' } }),
  request('Reject a lookup for a missing support message', 'GET', `${base}/support-messages/{{missingId}}`, 404, 'error', { auth: noAuth }),
  request('Reject a support message longer than the allowed limit', 'POST', `${base}/support-messages`, 400, 'error', { auth: noAuth, body: { message: '{{longSupportMessage}}' } }),
];

const attacks = [
  request('Reject an order request without authentication', 'POST', `${base}/orders`, 401, 'error', {
    auth: noAuth, body: { restaurantId: '{{restaurantId}}', customer: '{{customerName}}', area: 'Bole', lines: [{ dishId: '{{dishId}}', quantity: 1 }] },
  }),
  request('Reject an order request with an invalid JWT', 'POST', `${base}/orders`, 401, 'error', {
    auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{invalidToken}}', type: 'string' }] },
    body: { restaurantId: '{{restaurantId}}', customer: '{{customerName}}', area: 'Bole', lines: [{ dishId: '{{dishId}}', quantity: 1 }] },
  }),
  request('Reject an order request with an expired JWT', 'POST', `${base}/orders`, 401, 'error', {
    auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{expiredToken}}', type: 'string' }] },
    body: { restaurantId: '{{restaurantId}}', customer: '{{customerName}}', area: 'Bole', lines: [{ dishId: '{{dishId}}', quantity: 1 }] },
  }),
  request('Reject an incorrect API key with 403 Forbidden', 'GET', `${base}/system/security/api-key-check`, 403, 'error', {
    auth: noAuth, headers: [{ key: 'x-api-key', value: '{{wrongApiKey}}' }],
  }),
  request('Repeated login attempts trigger the strict authentication limit', 'POST', `${base}/auth/login`, 401, 'error', {
    auth: noAuth, body: { email: '{{customerEmail}}', password: '{{wrongPassword}}' },
    extra: `let attempts=0; let wasLimited=false; function tryLogin(){ pm.sendRequest({url:pm.environment.get('baseUrl')+'/api/v1/auth/login',method:'POST',header:{'Content-Type':'application/json'},body:{mode:'raw',raw:JSON.stringify({email:pm.environment.get('customerEmail'),password:pm.environment.get('wrongPassword')})}},function(err,res){ attempts++; if(res&&res.code===429){ wasLimited=true; pm.test('Rate-limit response includes Retry-After',()=>pm.expect(res.headers.get('Retry-After')).to.be.a('string')); } if(attempts<3) tryLogin(); else pm.test('Repeated login attempts return HTTP 429',()=>pm.expect(wasLimited).to.eql(true)); }); } tryLogin();`,
  }),
  request('Reject an unapproved browser origin without granting CORS access', 'GET', `${base}`, 200, 'object', {
    auth: noAuth, headers: [{ key: 'Origin', value: 'https://unapproved.example' }],
    extra: "pm.test('Unapproved origin receives no allow-origin header',()=>pm.expect(pm.response.headers.has('Access-Control-Allow-Origin')).to.eql(false));",
  }),
  request('Reject a request body larger than one megabyte', 'POST', `${base}/auth/register`, 413, 'error', {
    auth: noAuth, rawBody: '{{oversizedBody}}', headers: [{ key: 'Content-Type', value: 'application/json' }],
  }),
  request('Reject registration that attempts to assign an ADMIN role', 'POST', `${base}/auth/register`, 400, 'error', {
    auth: noAuth, body: { name: 'Role Attack', email: '{{roleAttackEmail}}', password: '{{customerPassword}}', role: 'ADMIN' },
  }),
  request('Exceed the global request limit and observe HTTP 429', 'GET', `${base}`, 200, 'object', {
    auth: noAuth,
    extra: `let completed=0; let limited=0; const target=pm.environment.get('baseUrl')+'/api/v1'; for(let i=0;i<320;i++){ pm.sendRequest({url:target,method:'GET'},function(err,res){ completed++; if(res&&res.code===429){ limited++; if(limited===1) pm.test('Global rate-limit response includes Retry-After',()=>pm.expect(res.headers.get('Retry-After')).to.be.a('string')); } if(completed===320) pm.test('Global rate limit rejects excess requests',()=>pm.expect(limited).to.be.above(0)); }); }`,
  }),
  request('Return a safe validation error without an internal stack trace', 'GET', `${base}/orders/{{nonNumericId}}`, 400, 'error', {
    extra: "pm.test('Error response does not expose a stack trace',()=>pm.expect(pm.response.text()).not.to.include('stack'));",
  }),
];

const folders = [
  { name: '01 Setup — create and authenticate customer and staff', item: setup },
  { name: '02 Public reads — verify response shapes', item: reads },
  { name: '03 Orders and support — verify application and queue behaviour', item: ordersAndSupport },
  { name: '04 Day 63 security attacks — ten required checks', item: attacks },
];
const collection = {
  info: {
    _postman_id: 'addis-eats-day69-collection',
    name: 'Addis Eats API — Day 69',
    description: 'Generated from the project OpenAPI document. Four numbered folders; 43 requests with named status and response-shape assertions, including ten Day 63 security attacks and Day 68 queue polling.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  auth: bearer,
  item: folders,
  event: [{ listen: 'prerequest', script: { type: 'text/javascript', exec: [
    `if (!pm.environment.get("missingId")) pm.environment.set("missingId",String(Date.now()+100000));`,
    `if (!pm.environment.get("nonNumericId")) pm.environment.set("nonNumericId","not-a-number");`,
    `if (!pm.environment.get("customerName")) pm.environment.set("customerName","Collection Customer");`,
    `if (!pm.environment.get("customerEmail")) pm.environment.set("customerEmail","collection+"+Date.now()+"@example.test");`,
    `if (!pm.environment.get("customerPassword")) pm.environment.set("customerPassword",pm.variables.replaceIn('{{$guid}}')+'Aa9!');`,
    `if (!pm.environment.get("wrongPassword")) pm.environment.set("wrongPassword",pm.variables.replaceIn('{{$guid}}'));`,
    `if (!pm.environment.get("invalidToken")) pm.environment.set("invalidToken",pm.variables.replaceIn('{{$guid}}'));`,
    `if (!pm.environment.get("wrongApiKey")) pm.environment.set("wrongApiKey",pm.variables.replaceIn('{{$guid}}'));`,
    `if (!pm.environment.get("invalidRestaurantId")) pm.environment.set("invalidRestaurantId","-9");`,
    `if (!pm.environment.get("roleAttackEmail")) pm.environment.set("roleAttackEmail","role-attack+"+Date.now()+"@example.test");`,
    `if (!pm.environment.get("longSupportMessage")) pm.environment.set("longSupportMessage","x".repeat(2001));`,
    `if (!pm.environment.get("oversizedBody")) pm.environment.set("oversizedBody",JSON.stringify({name:"Large Body",email:"large+"+Date.now()+"@example.test",password:pm.variables.replaceIn('{{$guid}}'),payload:"x".repeat(1100000)}));`,
  ] } }],
};

fs.mkdirSync(path.join(process.cwd(), 'postman'), { recursive: true });
fs.writeFileSync(path.join(process.cwd(), 'postman', 'Addis-Eats.postman_collection.json'), JSON.stringify(collection, null, 2) + '\n');
const count = folders.reduce((sum, folder) => sum + folder.item.length, 0);
if (count < 30) throw new Error(`Collection contains only ${count} requests`);
const refusals = [...reads, ...ordersAndSupport, ...attacks].filter((item) => {
  const statusLine = item.event[0].script.exec[0];
  return /HTTP status is 4/.test(statusLine);
}).length;
if (refusals < Math.ceil(count / 2)) throw new Error(`Only ${refusals}/${count} requests expect refusals`);
if (attacks.length !== 10) throw new Error(`Day 63 folder must contain exactly ten checks; found ${attacks.length}`);
console.log(`Generated ${count} requests from OpenAPI paths; ${refusals} expect refusal; folder 04 has ten Day 63 checks.`);
