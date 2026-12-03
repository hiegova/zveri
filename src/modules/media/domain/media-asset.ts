import type { WorkspaceId } from "@/src/shared/types/index.types";

export type MediaLifecycleStatus = "active" | "deleted";
export type MediaAsset = { id: string; workspaceId: WorkspaceId; bucket: string; objectKey: string; checksumSha256: string; lifecycleStatus: MediaLifecycleStatus };
