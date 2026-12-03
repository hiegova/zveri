import "server-only";

export type HistoryEvent = { id: string; workspaceId: string; eventType: string; payload: Record<string, unknown> };
