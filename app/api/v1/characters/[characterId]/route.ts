import { NextRequest } from "next/server";
import { createServerComposition } from "@/src/composition/server";
import { requireRequestContext } from "@/src/shared/application/request-context";
import { parseCharacterPatch, parseJson } from "@/src/shared/application/validation";
import { problemResponse, requestIdFrom } from "@/src/shared/errors/problem-details";
import { enforceMutationSecurity } from "@/src/shared/application/request-security";
import { getPublicConfig } from "@/src/shared/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ characterId: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const requestId = requestIdFrom(request);
  try {
    const composition = createServerComposition();
    const context = await requireRequestContext(request, composition.auth);
    const { characterId } = await params;
    return Response.json({ data: await composition.characters.get(context, characterId) }, { headers: { "X-Request-ID": requestId, "Cache-Control": "no-store" } });
  } catch (error) {
    return problemResponse(error, request, requestId);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const requestId = requestIdFrom(request);
  try {
    const composition = createServerComposition();
    const context = await requireRequestContext(request, composition.auth);
    const publicConfig = getPublicConfig();
    enforceMutationSecurity(request, { requireIdempotencyKey: true, allowedOrigins: [new URL(request.url).origin, ...(publicConfig.appUrl ? [publicConfig.appUrl] : [])] });
    const { characterId } = await params;
    const versionHeader = request.headers.get("if-match");
    const version = Number(versionHeader?.replace(/^W\//, "").replace(/^\"|\"$/g, ""));
    const character = await composition.characters.update(context, characterId, version, parseCharacterPatch(await parseJson(request)));
    return Response.json({ data: character }, { headers: { "X-Request-ID": requestId, "Cache-Control": "no-store" } });
  } catch (error) {
    return problemResponse(error, request, requestId);
  }
}
