# Day 74 handoff — Addis Eats Capstone

This folder is the cumulative candidate built from the supplied Day 71, Day 72 and Day 73 ZIP snapshots. It retains the Day 72 pagination and transition files and the Day 73 event/queue listener, authorization worksheet and progress notes.

## Start here

1. Read `DAY73-PROGRESS.md` and `GAPS.md` first. They identify checks that the supplied snapshot has not proved.
2. Copy `.env.example` to `.env` and set local-only secrets. Do not commit `.env`.
3. Start a Redis-compatible local service (Memurai is acceptable) using the host/port in `.env`.
4. Install dependencies with `npm install` (there is no lockfile in the supplied snapshots).
5. Run `npm run build`, `npm run lint`, and `npm test -- --runInBand`.
6. From a clean clone, run `bash scripts/final-check.sh`.
7. Import `postman/Addis-Eats-Capstone.postman_collection.json` and `postman/Addis-Eats-Capstone-Local.postman_environment.example.json` into Postman. Select `Addis Eats Capstone — Local`.

## Important accuracy note

This is not labelled fully green: the supplied Day 73 progress file explicitly says authorization, Redis event delivery, WebSocket room targeting, security reruns and clean-clone verification remain outstanding. Complete and record them using your actual current branch before submitting. The final-check script verifies lint, build and unit tests; it cannot prove the live Redis, WebSocket, Postman or classmate checks.
