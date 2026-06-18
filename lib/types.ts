export const CHARACTER_SLUG = "test-character";
export const STORAGE_BUCKET = "character-poc";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type Character = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  metadata: JsonValue;
  created_at: string;
  updated_at: string;
};

export type CharacterFile = {
  id: string;
  character_id: string;
  kind: "image" | "audio";
  bucket: string;
  storage_path: string;
  original_name: string;
  content_type: string;
  size_bytes: number;
  checksum_sha256: string;
  metadata: JsonValue;
  created_at: string;
};

export type CharacterRevision = {
  id: string;
  character_id: string;
  revision_number: number;
  snapshot: JsonValue;
  created_at: string;
};

export type AuditLogEvent = {
  id: string;
  character_id: string | null;
  action: string;
  payload: JsonValue;
  created_at: string;
};

export type CharacterBundle = {
  character: Character | null;
  files: CharacterFile[];
  revisions: CharacterRevision[];
  auditEvents: AuditLogEvent[];
};

export type BackupPackage = {
  version: 1;
  exportedAt: string;
  character: Character;
  files: CharacterFile[];
  revisions: CharacterRevision[];
  auditEvents: AuditLogEvent[];
  binaryFiles: Array<{
    kind: "image" | "audio";
    bucket: string;
    storagePath: string;
    originalName: string;
    contentType: string;
    sizeBytes: number;
    checksumSha256: string;
    base64: string;
  }>;
};
