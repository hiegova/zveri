import type { WorkspaceId, CharacterId } from "@/src/shared/types/index.types";

export type CharacterCollection = {
  id: string;
  workspaceId: WorkspaceId;
  key: string;
  name: string;
};

export type CollectionItem = { collectionId: string; characterId: CharacterId; position: number };
