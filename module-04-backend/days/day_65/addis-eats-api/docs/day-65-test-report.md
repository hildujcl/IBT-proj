# Day 65 – API Test Report

## Objective

Verify that order confirmations are composed correctly, written by the console mailer, protected against duplicate sends, and do not make order creation depend on mailer availability.

## Test environment

- Project: Addis Eats API
- Runtime: Node.js and NestJS
- Base URL: `http://localhost:3000/api/v1`
- Client: Postman
- Mail output: `./tmp/mail/`

## Test cases

| ID | Test | Steps | Expected result | Actual result |
|---|---|---|---|---|
| NTF-01 | Create an order | Register/login; POST `/orders` with a valid access token and valid order body | `201 Created`; `Location` header exists | Pending execution |
| NTF-02 | HTML template | Open generated `.html` file from `tmp/mail` in a browser | Layout is readable; restaurant, customer, order ID, items, area, subtotal, delivery fee and total appear | Pending execution |
| NTF-03 | Plain-text parity | Open generated `.txt` file | Every order fact shown in HTML is also present in text | Pending execution |
| NTF-04 | Subject readability | Inspect `subject` passed to mailer in unit test | Subject names restaurant and grand total | Covered by unit test; run locally |
| NTF-05 | Address masking | Inspect terminal logs after order creation | Recipient is masked; full address does not appear | Pending execution |
| NTF-06 | Broken mailer outage | Run `npm run test:e2e -- --runInBand` | Test-only mailer throws; POST `/orders` still returns `201` | Pending execution |
| NTF-07 | Idempotency | Run `npm test -- --runInBand` | Two `orderPlaced` calls for same order call `send` once | Covered by unit test; run locally |
| NTF-08 | Temporary files ignored | Run `git check-ignore tmp/mail` | Git reports `tmp/mail` as ignored | Pending execution |

## Automated tests

Run the notification unit tests:

```bash
npm test -- --runInBand notifications.service.spec.ts
```

Run the deliberately broken mailer HTTP test:

```bash
npm run test:e2e -- --runInBand
```

Run the complete build and test suite:

```bash
npm run build
npm test -- --runInBand
```

## Postman evidence

Save genuine screenshots from your local Postman run in `docs/screenshots/`:

1. `01-register-or-login.png` – successful registration or login showing the token response (hide the token before sharing publicly).
2. `02-order-created-201.png` – POST `/orders` with `201 Created` and the `Location` response header.
3. `03-order-response.png` – created order response; confirm it does not expose the owner's email.
4. `04-console-mail-output.png` – terminal showing only a masked recipient and generated output paths.
5. `05-html-confirmation.png` – generated HTML opened in a browser.
6. `06-text-confirmation.png` – generated plain-text confirmation.
7. `07-tmp-gitignored.png` – `git check-ignore tmp/mail` output.

Do not mark a test as passed or insert a screenshot until you have performed that test on your machine. This report intentionally starts with pending results.

## Result summary

Complete this section after running the tests:

- Total test cases: 8
- Passed: ___
- Failed: ___
- Not run: ___
- Overall result: ___

## Notes / defects

Record any unexpected output, reproduction steps, and fixes here.
