import { getCharacterFile } from "@/lib/backup";
import { downloadStorageObject } from "@/lib/supabase-rest";
import type { CharacterFile } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const allowedKinds = new Set<CharacterFile["kind"]>(["image", "audio"]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  const { kind } = await params;

  if (!allowedKinds.has(kind as CharacterFile["kind"])) {
    return Response.json({ error: "Unsupported media kind." }, { status: 404 });
  }

  const file = await getCharacterFile(kind as CharacterFile["kind"]);

  if (!file) {
    return Response.json({ error: "Media file not found." }, { status: 404 });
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
    },
  });
}
