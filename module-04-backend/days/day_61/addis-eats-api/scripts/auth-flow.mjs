import 'dotenv/config';
const base = (process.env.API_BASE_URL ?? 'http://localhost:3000/api/v1').replace(/\/$/, '');
const password = process.env.AUTH_FLOW_PASSWORD ?? process.env.SEED_USER_PASSWORD;
if (!password || password.length < 12) throw new Error('Set AUTH_FLOW_PASSWORD or SEED_USER_PASSWORD (minimum 12 characters).');

async function call(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: response.status, data };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`PASS ${message}`);
}
function containsHash(value) {
  return /passwordHash|refreshHash|\$argon2(id|i|d)\$/.test(JSON.stringify(value));
}

const email = `day61-${Date.now()}@addiseats.local`;
const register = await call('/auth/register', { method: 'POST', body: { email, password } });
assert(register.status === 201, 'register returns 201');
assert(!containsHash(register.data), 'registration response contains no password or refresh hash');
const duplicate = await call('/auth/register', { method: 'POST', body: { email, password } });
assert(duplicate.status === 409, 'duplicate registration returns 409');

const login = await call('/auth/login', { method: 'POST', body: { email, password } });
assert(login.status === 201 && typeof login.data?.accessToken === 'string' && typeof login.data?.refreshToken === 'string', 'login returns access and refresh tokens');
assert(!containsHash(login.data), 'login response contains no password or refresh hash');
const claims = JSON.parse(Buffer.from(login.data.accessToken.split('.')[1], 'base64url').toString('utf8'));
assert(Array.isArray(claims.roles) && claims.roles.includes('customer'), 'JWT contains the customer role');

const me = await call('/auth/me', { token: login.data.accessToken });
assert(me.status === 200 && me.data.email === email, 'GET /auth/me returns the authenticated user');
assert(!containsHash(me.data), 'me response contains no password or refresh hash');

const parts = login.data.accessToken.split('.');
const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
payload.roles = ['admin'];
const tampered = `${parts[0]}.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.${parts[2]}`;
const tamperedResponse = await call('/auth/me', { token: tampered });
assert(tamperedResponse.status === 401, 'tampered JWT payload returns 401');

const refreshed = await call('/auth/refresh', { method: 'POST', body: { refreshToken: login.data.refreshToken } });
assert(refreshed.status === 201 && refreshed.data?.accessToken && refreshed.data?.refreshToken, 'refresh rotates both tokens');
assert(!containsHash(refreshed.data), 'refresh response contains no password or refresh hash');
const replay = await call('/auth/refresh', { method: 'POST', body: { refreshToken: login.data.refreshToken } });
assert(replay.status === 401, 'previous refresh token cannot be replayed');

const publicRestaurants = await call('/restaurants');
assert(publicRestaurants.status === 200, 'restaurants are public without a token');
const protectedOrders = await call('/orders');
assert(protectedOrders.status === 401, 'orders require an access token');

const badPassword = await call('/auth/login', { method: 'POST', body: { email, password: `${password}-wrong` } });
const missingEmail = await call('/auth/login', { method: 'POST', body: { email: `missing-${email}`, password } });
assert(badPassword.status === 401 && missingEmail.status === 401, 'both login failure cases return 401');
assert(badPassword.data.message === missingEmail.data.message, 'both login failure cases use one message');

if (process.env.APP_LOG_FILE) {
  const fs = await import('node:fs/promises');
  const logs = await fs.readFile(process.env.APP_LOG_FILE, 'utf8');
  assert(!/\$argon2(id|i|d)\$|passwordHash|refreshHash/.test(logs), 'application log contains no Argon2 hash or hash field');
}
console.log('\nAuthentication flow completed successfully.');
