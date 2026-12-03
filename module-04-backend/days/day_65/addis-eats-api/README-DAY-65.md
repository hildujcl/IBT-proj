# Day 65 – Confirmations That Survive an Outage

## Install and run

```bash
npm install
npm run build
npm run start:dev
```

Create a local `.env` file (do not commit it):

```env
PORT=3000
JWT_SECRET=replace-with-a-long-random-secret
APP_BASE_URL=http://localhost:3000
```

## Main files added

```text
src/
├── common/utils/format-etb.ts
├── notifications/
│   ├── interfaces/mailer.interface.ts
│   ├── mailers/console-mailer.service.ts
│   ├── templates/order-confirmed.html
│   ├── templates/order-confirmed.txt
│   ├── notifications.module.ts
│   ├── notifications.service.ts
│   └── notifications.service.spec.ts
└── order/ (updated)

docs/
├── api-documentation.md
├── day-65-test-report.md
└── screenshots/

postman/day_65.postman_collection.json
test/notifications-outage.e2e-spec.ts
```

## Postman

Import `postman/day_65.postman_collection.json`. Run Register or Login, then run Create order. The collection stores the access token automatically.

## Mail output

After order creation, inspect `tmp/mail/`. Each successful notification writes one HTML and one plain-text file. Open the HTML file in a browser and compare its facts with the text file.

## Tests

```bash
npm test -- --runInBand notifications.service.spec.ts
npm run test:e2e -- --runInBand
npm run build
npm test -- --runInBand
```

The e2e test overrides the mailer with a deliberately broken test implementation and checks that order creation still returns `201`.

## Git

```bash
git status
 git add .
git commit -m "Complete Day 65 order confirmation notifications"
git push -u origin day_65
```

Do not commit `.env`, `tmp/`, access tokens, or passwords. Capture actual Postman screenshots and add them under `docs/screenshots/` before submission.
