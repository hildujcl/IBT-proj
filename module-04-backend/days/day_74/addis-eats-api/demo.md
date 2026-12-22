# Addis Eats — Day 74 demonstration (eight steps)

**Status:** Rehearsal checklist. Do not say a command was run or a check passed until you have executed it on the assessment clone today. Fill in the date and measured duration after each rehearsal.

1. **Show the repository and setup.** Run `git status --short`, `git branch --show-current`, and `node --version`; point to this README and `.env.example`.
2. **Install from a clean clone.** Run `npm install` (or `npm ci` once a reviewed `package-lock.json` is committed), then `npm run build`.
3. **Run automated checks.** Run `npm run lint` and `npm test -- --runInBand`; show the actual totals and any failures.
4. **Show API documentation.** Start Redis/Memurai and the API using the README instructions, open `http://localhost:3000/docs`, and show the committed `openapi.json` plus its import in the `Addis Eats Capstone` Postman collection.
5. **Create or select one test order.** Use the documented Postman request and a valid customer bearer token; record the returned order ID and `X-Request-ID`.
6. **Trace the order event.** Move the order through one allowed status transition using the documented request. Show the same request ID in the HTTP request, domain-event/gateway log, queue enqueue log, and completed worker log. Do not expose tokens or customer contact details.
7. **Demonstrate authorization and room isolation.** Use two separate test accounts in two browser sessions; show the actual allow/deny results for the restaurant/order rooms and the restaurant-owned dish policy. Refer to the completed authorization matrix.
8. **Show security and final verification.** Run `bash scripts/final-check.sh`, execute the Day 74 Postman folder and remaining security checks, then show the real reports and the completed GAPS/SECURITY notes.

## Rehearsal record

- Rehearsal 1 date/time: **Fill after running**
- Rehearsal 1 duration: **Fill after timing**
- Rehearsal 2 date/time: **Fill after running**
- Rehearsal 2 duration: **Fill after timing**
- Second rehearsal under 10 minutes: **Not yet verified**

Do not leave placeholders in the submitted copy. If `final-check.sh` is green, stop feature work as the assignment instructs.
