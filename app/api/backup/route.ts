import { createBackupPackage } from "@/lib/backup";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const backup = await createBackupPackage();
  const body = JSON.stringify(backup, null, 2);
  const filename = `character-backup-${backup.character.slug}-${backup.exportedAt.slice(0, 10)}.json`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
