import type { Character, CharacterCreateInput, CharacterPatchInput, CharacterId, JsonValue, WorkspaceId } from "@/src/shared/types/index.types";
import type { CharacterCursor } from "@/src/shared/application/pagination";

export type AuthenticatedIdentity = {
  subject: string;
  workspaceId: WorkspaceId;
};

export type RequestContext = {
  requestId: string;
  identity: AuthenticatedIdentity;
};

export type CharacterQuery = {
  workspaceId: WorkspaceId;
  cursor?: CharacterCursor;
  limit: number;
};

export interface CharacterRepository {
  list(query: CharacterQuery): Promise<{ items: Character[]; nextCursor: string | null }>;
  create(workspaceId: WorkspaceId, input: CharacterCreateInput): Promise<Character>;
  get(workspaceId: WorkspaceId, id: CharacterId): Promise<Character | null>;
  update(
    workspaceId: WorkspaceId,
    id: CharacterId,
    version: number,
    input: CharacterPatchInput,
  ): Promise<Character | null>;
}

export type TransactionQuery = {
  query<T = unknown>(sql: string, values?: readonly unknown[]): Promise<{ rows: T[]; rowCount: number | null }>;
};

export interface UnitOfWork {
  run<T>(work: (transaction: TransactionQuery) => Promise<T>): Promise<T>;
}

export interface FileStorage {
  put(input: { bucket: string; objectKey: string; body: Blob; contentType: string }): Promise<void>;
  get(input: { bucket: string; objectKey: string }): Promise<Response>;
}

export interface CacheProvider {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  invalidate(prefix: string): Promise<void>;
}

export interface AuthPort {
  authenticate(request: Request): Promise<AuthenticatedIdentity | null>;
}

export interface BackupPort {
  create(): Promise<unknown>;
  restore(input: unknown): Promise<void>;
  verify(input: unknown): void;
  verifyRestored(input: unknown): Promise<void>;
  getCharacterBundle(): Promise<unknown>;
  getCharacterFile(kind: "image" | "audio"): Promise<unknown | null>;
  saveCharacterFromForm(formData: FormData): Promise<void>;
  sha256(buffer: Uint8Array): string;
}

export interface MonitoringPort {
  record(event: { requestId: string; code: string; operation: string }): void;
}

export interface JobRepository {
  enqueue(input: { workspaceId: WorkspaceId; type: string; payload: JsonValue }): Promise<{ id: string; status: string }>;
  get(workspaceId: WorkspaceId, id: string): Promise<{ id: string; status: string; result: JsonValue | null } | null>;
}

