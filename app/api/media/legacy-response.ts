export type LegacyMediaNotFoundMessage =
  | "Unsupported media kind."
  | "Media file not found.";

/**
 * Preserve the legacy media route's JSON 404 contract while keeping the
 * response text constrained to the documented public messages.
 */
export function legacyMediaNotFoundResponse(
  requestId: string,
  message: LegacyMediaNotFoundMessage,
): Response {
  return Response.json(
    { error: message },
    { status: 404, headers: { "X-Request-ID": requestId } },
  );
}
