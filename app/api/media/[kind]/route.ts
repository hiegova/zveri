import { getCharacterFile } from "@/lib/backup";
import { downloadStorageObject } from "@/lib/supabase-rest";
import type { CharacterFile } from "@/lib/types";
import { createServerComposition } from "@/src/composition/server";
import { requireRequestContext } from "@/src/shared/application/request-context";
import { problemResponse, requestIdFrom } from "@/src/shared/errors/problem-details";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const allowedKinds = new Set<CharacterFile["kind"]>(["image", "audio"]);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  const { kind } = await params;
  const requestId = requestIdFrom(request);

  try {
    if (!allowedKinds.has(kind as CharacterFile["kind"])) {
      return Response.json({ error: "Unsupported media kind." }, { status: 404, headers: { "X-Request-ID": requestId } });
    }

    const composition = createServerComposition();
    await requireRequestContext(request, composition.auth);

    const file = await getCharacterFile(kind as CharacterFile["kind"]);

    if (!file) {
      return Response.json({ error: "Media file not found." }, { status: 404, headers: { "X-Request-ID": requestId } });
    }

    const storageResponse = await downloadStorageObject(
      file.bucket,
      file.storage_path,
    );

    return new Response(storageResponse.body, {
      headers: {
        "Content-Type": file.content_type,
        "Content-Length": String(file.size_bytes),
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(file.original_name)}`,
        "Cache-Control": "private, no-store",
        "X-Request-ID": requestId,
      },
    });
  } catch (error) {
    return problemResponse(error, request, requestId);
  }
}
