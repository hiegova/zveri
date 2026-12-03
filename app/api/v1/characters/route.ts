import { NextRequest } from "next/server";
import { createServerComposition } from "@/src/composition/server";
import { requireRequestContext } from "@/src/shared/application/request-context";
import { parseCharacterCreate, parseJson } from "@/src/shared/application/validation";
import { problemResponse, requestIdFrom } from "@/src/shared/errors/problem-details";
import { enforceMutationSecurity } from "@/src/shared/application/request-security";
import { getPublicConfig } from "@/src/shared/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const requestId = requestIdFrom(request);
  try {
    const composition = createServerComposition();
    const context = await requireRequestContext(request, composition.auth);
    const result = await composition.characters.list(context, request.nextUrl.searchParams.get("cursor") ?? undefined, request.nextUrl.searchParams.get("limit"));
    return Response.json({ data: result.items, pagination: { nextCursor: result.nextCursor } }, { headers: { "X-Request-ID": requestId, "Cache-Control": "no-store" } });
  } catch (error) {
    return problemResponse(error, request, requestId);
  }
}

export async function POST(request: NextRequest) {
  const requestId = requestIdFrom(request);
  try {
    const composition = createServerComposition();
    const context = await requireRequestContext(request, composition.auth);
    const publicConfig = getPublicConfig();
    enforceMutationSecurity(request, { requireIdempotencyKey: true, allowedOrigins: [new URL(request.url).origin, ...(publicConfig.appUrl ? [publicConfig.appUrl] : [])] });
    const input = parseCharacterCreate(await parseJson(request));
    const character = await composition.characters.create(context, input);
    return Response.json({ data: character }, { status: 201, headers: { "X-Request-ID": requestId, "Cache-Control": "no-store" } });
  } catch (error) {
    return problemResponse(error, request, requestId);
  }
}
