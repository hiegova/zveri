# REST conventions

The versioned API uses `/api/v1`, JSON success envelopes (`data`), cursor pagination, `If-Match-Version` optimistic preconditions, `X-Request-ID`, and `application/problem+json` failures. Authentication and Workspace membership are derived on the server before repository access.

`X-Request-ID` remains an optional string for compatible callers: after trimming, a printable HTTP-header value up to 128 characters is accepted and echoed as the effective correlation ID. A missing, empty or non-printable value is replaced with a generated `req_<UUID>` value, which is returned in both the response header and Problem Details body; request IDs are correlation metadata, not a credential channel.
