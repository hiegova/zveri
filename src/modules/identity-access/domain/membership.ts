import type { WorkspaceId } from "@/src/shared/types/index.types";

export type MembershipRole = "owner" | "admin" | "member";
export type Membership = { workspaceId: WorkspaceId; subject: string; role: MembershipRole };
