# Day 74 Postman verification

The cumulative collection is `../Addis-Eats-Capstone.postman_collection.json` and the environment template is `../Addis-Eats-Capstone-Local.postman_environment.example.json`.

Import both into Postman, select **Addis Eats Capstone — Local**, then run folder **10 — Day 74 Final Verification** after the API is running.

The OpenAPI request checks that every documented operation has a tag and summary. The correlation request checks that the API returns the supplied `X-Request-ID` header. These checks do not prove that a background job completed; capture the same ID in API, event, queue and worker logs during the manual order trace.

The collection preserves the existing nine folders and requests. Existing environment variables are retained; token and record-ID values are intentionally blank because Postman scripts populate them during execution.
