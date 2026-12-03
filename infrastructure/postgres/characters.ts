import { restGet, restInsert, restPatch } from "@/lib/supabase-rest";
import { DomainError } from "@/src/shared/errors/domain-error";
import type { CharacterRepository } from "@/src/shared/application/ports";
import type { Character, CharacterCreateInput, CharacterId, CharacterPatchInput, WorkspaceId } from "@/src/shared/types/index.types";

type CharacterRow = {
  id: string;
  workspace_id: string;
  slug: string;
  name: string | null;
  summary: string | null;
  description: string | null;
  metadata: Character["metadata"];
  status: Character["status"];
  version: number;
  created_at: string;
  updated_at: string;
};

function toCharacter(row: CharacterRow): Character {
  return {
    id: row.id as CharacterId,
    workspaceId: row.workspace_id as WorkspaceId,
    slug: row.slug,
    name: row.name ?? "",
    summary: row.summary ?? "",
    description: row.description ?? "",
    metadata: row.metadata ?? {},
    status: row.status ?? "active",
    version: Number(row.version ?? 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function eq(name: string, value: string) {
  return `${name}=eq.${encodeURIComponent(value)}`;
}

export class PostgrestCharacterRepository implements CharacterRepository {
  async list(query: { workspaceId: WorkspaceId; cursor?: string; limit: number }) {
    const filters = [eq("workspace_id", query.workspaceId), "select=*", "order=created_at.desc,id.desc", `limit=${query.limit + 1}`];
    if (query.cursor) filters.push(`id=lt.${encodeURIComponent(query.cursor)}`);
    const rows = await restGet<CharacterRow>("characters", `?${filters.join("&")}`);
    const hasNext = rows.length > query.limit;
    const items = rows.slice(0, query.limit).map(toCharacter);
    return { items, nextCursor: hasNext ? items.at(-1)?.id ?? null : null };
  }

  async create(workspaceId: WorkspaceId, input: CharacterCreateInput) {
    const [row] = await restInsert<CharacterRow>("characters", {
      workspace_id: workspaceId,
      slug: input.slug,
      name: input.name ?? "",
      summary: input.summary ?? "",
      description: input.description ?? "",
      metadata: input.metadata ?? {},
      status: "active",
      version: 0,
    });
    if (!row) throw new DomainError("dependency_unavailable", "Character storage returned no row.");
    return toCharacter(row);
  }

  async get(workspaceId: WorkspaceId, id: CharacterId) {
    const rows = await restGet<CharacterRow>("characters", `?${eq("workspace_id", workspaceId)}&${eq("id", id)}&select=*&limit=1`);
    return rows[0] ? toCharacter(rows[0]) : null;
  }

  async update(workspaceId: WorkspaceId, id: CharacterId, version: number, input: CharacterPatchInput) {
    const payload = { ...input, version: version + 1, updated_at: new Date().toISOString() };
    const rows = await restPatch<CharacterRow>("characters", `?${eq("workspace_id", workspaceId)}&${eq("id", id)}&version=eq.${version}`, payload);
    return rows[0] ? toCharacter(rows[0]) : null;
  }
}
