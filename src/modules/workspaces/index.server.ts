import "server-only";

export type WorkspaceMembership = {
  workspaceId: string;
  subject: string;
  role: "owner" | "admin" | "member";
};
