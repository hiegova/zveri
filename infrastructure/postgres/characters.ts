import { restGet, restInsert, restPatch } from "@/lib/supabase-rest";
import { DomainError } from "@/src/shared/errors/domain-error";
import { encodeCursor } from "@/src/shared/application/pagination";
import type { CharacterRepository, CharacterQuery } from "@/src/shared/application/ports";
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
  async list(query: CharacterQuery) {
    const cursor = query.cursor;
    const isLegacyCursor = cursor?.kind === "legacy";
    const filters = [
      eq("workspace_id", query.workspaceId),
      "select=*",
      isLegacyCursor ? "order=created_at.desc,id.desc" : "order=version.desc,id.desc",
      `limit=${query.limit + 1}`,
    ];
    if (cursor?.kind === "legacy") {
      filters.push(`id=lt.${encodeURIComponent(cursor.id)}`);
    } else if (cursor) {
      const version = encodeURIComponent(String(cursor.version));
      const id = encodeURIComponent(cursor.id);
      filters.push(`or=(version.lt.${version},and(version.eq.${version},id.lt.${id}))`);
    }
    const rows = await restGet<CharacterRow>("characters", `?${filters.join("&")}`);
    const hasNext = rows.length > query.limit;
    const items = rows.slice(0, query.limit).map(toCharacter);
    const lastItem = items.at(-1);
    return {
      items,
      nextCursor: hasNext && lastItem
        ? isLegacyCursor
          ? lastItem.id
          : encodeCursor({ id: lastItem.id, version: lastItem.version })
        : null,
    };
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
