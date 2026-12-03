import type { WorkspaceId, CharacterId, JsonValue } from "@/src/shared/types/index.types";

export type Ability = { id: string; workspaceId: WorkspaceId; key: string; name: string; version: number; metadata: JsonValue };
export type CharacterAbility = { characterId: CharacterId; abilityId: string; config: JsonValue };
