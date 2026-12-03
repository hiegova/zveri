import type { WorkspaceId } from "@/src/shared/types/index.types";

export type Workspace = {
  id: WorkspaceId;
  name: string;
  ownerSubject: string;
  createdAt: string;
};
