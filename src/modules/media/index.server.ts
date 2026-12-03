import "server-only";

export type MediaAsset = { id: string; workspaceId: string; objectKey: string; checksumSha256: string; status: "active" | "deleted" };
