export type JsonPrimitive = string | number | boolean | null;

export type JsonValue =
  | JsonPrimitive
  | JsonValue[]
  | { [key: string]: JsonValue };

/** Runtime environments. `test` remains a compatibility alias for existing callers. */
export type Environment = "development" | "test" | "testing" | "production" | "preview";

export type WorkspaceId = string & { readonly __brand: "WorkspaceId" };
export type CharacterId = string & { readonly __brand: "CharacterId" };

export type CharacterStatus = "active" | "archived" | "deleted";

export type Character = {
  id: CharacterId;
  workspaceId: WorkspaceId;
  slug: string;
  name: string;
  summary: string;
  description: string;
  metadata: JsonValue;
  status: CharacterStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type CharacterCreateInput = {
  slug: string;
  name?: string;
  summary?: string;
  description?: string;
  metadata?: JsonValue;
};

export type CharacterPatchInput = Partial<
  Pick<CharacterCreateInput, "name" | "summary" | "description" | "metadata">
>;

