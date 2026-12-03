# REST conventions

The versioned API uses `/api/v1`, JSON success envelopes (`data`), cursor pagination, `If-Match-Version` optimistic preconditions, `X-Request-ID`, and `application/problem+json` failures. Authentication and Workspace membership are derived on the server before repository access.
