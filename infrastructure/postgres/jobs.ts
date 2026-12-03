import { restGet, restInsert } from "@/lib/supabase-rest";
import type { JobRepository } from "@/src/shared/application/ports";
import type { JsonValue, WorkspaceId } from "@/src/shared/types/index.types";

type JobRow = { id: string; status: string; result: JsonValue | null };

export class PostgrestJobRepository implements JobRepository {
  async enqueue(_input: { workspaceId: WorkspaceId; type: string; payload: JsonValue }): Promise<{ id: string; status: string }> {
    const [row] = await restInsert<JobRow>("jobs", {
      workspace_id: _input.workspaceId,
      type: _input.type,
      payload: _input.payload,
      status: "queued",
    });
    if (!row) throw new Error("Job storage returned no row.");
    return { id: row.id, status: row.status };
  }

  async get(workspaceId: WorkspaceId, id: string) {
    const rows = await restGet<JobRow>("jobs", `?workspace_id=eq.${encodeURIComponent(workspaceId)}&id=eq.${encodeURIComponent(id)}&select=id,status,result&limit=1`);
    const row = rows[0];
    return row ? { id: row.id, status: row.status, result: row.result } : null;
  }
}
