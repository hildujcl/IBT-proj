# Day 67 — Support Triage

## Behaviour

- `POST /api/v1/support-messages` validates the input, stores a QUEUED record and returns HTTP 201 without waiting for classification.
- Classification runs asynchronously after the response is prepared. `GET /api/v1/support-messages/:id` shows QUEUED, CLASSIFIED or FALLBACK.
- The system prompt is loaded from `prompts/triage.system.md` at startup; no prompt text is embedded in a service.
- `AI_SERVICE` is the injection token. FakeAiService is the default and needs no API key or network. Set `AI_PROVIDER=openai` and `AI_API_KEY` to select the OpenAI-compatible provider.
- Provider timeout is 5 seconds; `max_tokens` is capped at 180.
- Both failure paths use a safe OTHER/LOW manual-review result: (1) provider/network/timeout failure; (2) malformed JSON or schema/category validation failure.
- Logs include latencyMs, promptTokens and completionTokens. Message content, customer name and phone are not logged or sent to the model.

## Install and run

```bash
npm install
npm run build
npm run start:dev
```

No AI key is needed. Example:

```http
POST http://localhost:3000/api/v1/support-messages
Content-Type: application/json

{"message":"My delivery is late","customerName":"Test Customer","phone":"0911000000"}
```

Run the twenty-case score:

```bash
npm run test:triage-score
```

The score is a measured percentage, not an all-cases-must-pass assertion; the test requires it to exceed 80%.
