# Contract verification

The repository contract test checks that OpenAPI paths stay under `/api/v1`, the character and durable job resources, `If-Match`, idempotency and Problem Details are declared. Runtime tests verify Problem Details fields, request IDs, `202 Accepted`, CSRF and CORS rejection. OpenAPI 3.1 YAML parse passes; external validator execution is `NOT RUN` unless a dedicated validator is installed.
