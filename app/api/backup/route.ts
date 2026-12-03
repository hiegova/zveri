import { createServerComposition } from "@/src/composition/server";
import { problemResponse, requestIdFrom } from "@/src/shared/errors/problem-details";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const requestId = requestIdFrom(request);
  try {
    const backup = await createServerComposition().backup.create();
    const body = JSON.stringify(backup, null, 2);
    const filename = `character-backup-${backup.character.slug}-${backup.exportedAt.slice(0, 10)}.json`;

    return new Response(body, {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Request-ID": requestId,
      },
    });
  } catch (error) {
    return problemResponse(error, request, requestId);
  }
}
