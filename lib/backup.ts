import { createHash } from "node:crypto";
import {
  CHARACTER_SLUG,
  STORAGE_BUCKET,
  type AuditLogEvent,
  type BackupPackage,
  type Character,
  type CharacterBundle,
  type CharacterFile,
  type CharacterRevision,
  type JsonValue,
} from "./types";
import {
  downloadStorageObject,
  ensureStorageBucket,
  restGet,
  restInsert,
  restUpsert,
  uploadStorageObject,
} from "./supabase-rest";

function safeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
}

function sha256(buffer: Buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function parseMetadata(value: FormDataEntryValue | null): JsonValue {
  if (!value || typeof value !== "string") {
    return {};
  }

  return JSON.parse(value) as JsonValue;
}

export async function getCharacterBundle(): Promise<CharacterBundle> {
  const [character] = await restGet<Character>(
    "characters",
    `?slug=eq.${CHARACTER_SLUG}&select=*`,
  );

  if (!character) {
    return { character: null, files: [], revisions: [], auditEvents: [] };
  }

  const [files, revisions, auditEvents] = await Promise.all([
    restGet<CharacterFile>(
      "character_files",
      `?character_id=eq.${character.id}&select=*&order=kind.asc`,
    ),
    restGet<CharacterRevision>(
      "character_revisions",
      `?character_id=eq.${character.id}&select=*&order=revision_number.desc`,
    ),
    restGet<AuditLogEvent>(
      "audit_log_events",
      `?character_id=eq.${character.id}&select=*&order=created_at.desc&limit=10`,
    ),
  ]);

  return { character, files, revisions, auditEvents };
}

export async function saveCharacterFromForm(formData: FormData) {
  await ensureStorageBucket();

  const name = String(formData.get("name") || "Test Character");
  const summary = String(formData.get("summary") || "");
  const description = String(formData.get("description") || "");
  const metadata = parseMetadata(formData.get("metadata"));

  const [character] = await restUpsert<Character>(
    "characters",
    {
      slug: CHARACTER_SLUG,
      name,
      summary,
      description,
      metadata,
      updated_at: new Date().toISOString(),
    },
    "slug",
  );

  const uploadedFiles: CharacterFile[] = [];

  for (const kind of ["image", "audio"] as const) {
    const file = formData.get(kind);

    if (!(file instanceof File) || file.size === 0) {
      continue;
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const checksum = sha256(buffer);
    const storagePath = `characters/${character.id}/${kind}-${Date.now()}-${safeFileName(file.name)}`;
    const contentType = file.type || "application/octet-stream";

    await uploadStorageObject(
      STORAGE_BUCKET,
      storagePath,
      new Blob([buffer], { type: contentType }),
      contentType,
    );

    const [fileRow] = await restUpsert<CharacterFile>(
      "character_files",
      {
        character_id: character.id,
        kind,
        bucket: STORAGE_BUCKET,
        storage_path: storagePath,
        original_name: file.name,
        content_type: contentType,
        size_bytes: file.size,
        checksum_sha256: checksum,
        metadata: { uploadedFrom: "character-form" },
      },
      "character_id,kind",
    );

    uploadedFiles.push(fileRow);
  }

  const [latestRevisions, currentFiles] = await Promise.all([
    restGet<CharacterRevision>(
      "character_revisions",
      `?character_id=eq.${character.id}&select=revision_number&order=revision_number.desc&limit=1`,
    ),
    restGet<CharacterFile>(
      "character_files",
      `?character_id=eq.${character.id}&select=*&order=kind.asc`,
    ),
  ]);

  const latestRevision = latestRevisions[0];
  const revisionNumber = (latestRevision?.revision_number ?? 0) + 1;

  await restInsert<CharacterRevision>("character_revisions", {
    character_id: character.id,
    revision_number: revisionNumber,
    snapshot: {
      character,
      files: currentFiles,
      reason: "save-character-form",
    },
  });

  await restInsert<AuditLogEvent>("audit_log_events", {
    character_id: character.id,
    action: "character.saved",
    payload: {
      slug: CHARACTER_SLUG,
      revisionNumber,
      uploadedFileKinds: uploadedFiles.map((file) => file.kind),
    },
  });
}

export async function createBackupPackage(): Promise<BackupPackage> {
  const bundle = await getCharacterBundle();

  if (!bundle.character) {
    throw new Error("No test character exists yet. Save it before exporting.");
  }

  const binaryFiles = await Promise.all(
    bundle.files.map(async (file) => {
      const response = await downloadStorageObject(file.bucket, file.storage_path);
      const bytes = Buffer.from(await response.arrayBuffer());

      return {
        kind: file.kind,
        bucket: file.bucket,
        storagePath: file.storage_path,
        originalName: file.original_name,
        contentType: file.content_type,
        sizeBytes: file.size_bytes,
        checksumSha256: sha256(bytes),
        base64: bytes.toString("base64"),
      };
    }),
  );

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    character: bundle.character,
    files: bundle.files,
    revisions: bundle.revisions,
    auditEvents: bundle.auditEvents,
    binaryFiles,
  };
}

export async function restoreBackupPackage(backup: BackupPackage) {
  if (backup.version !== 1) {
    throw new Error("Unsupported backup package version.");
  }

  await ensureStorageBucket();

  const [character] = await restUpsert<Character>(
    "characters",
    backup.character,
    "id",
  );

  for (const binaryFile of backup.binaryFiles) {
    const bytes = Buffer.from(binaryFile.base64, "base64");
    const checksum = sha256(bytes);

    if (checksum !== binaryFile.checksumSha256) {
      throw new Error(`Checksum mismatch for ${binaryFile.storagePath}.`);
    }

    await uploadStorageObject(
      binaryFile.bucket,
      binaryFile.storagePath,
      new Blob([bytes], { type: binaryFile.contentType }),
      binaryFile.contentType,
    );
  }

  for (const file of backup.files) {
    await restUpsert<CharacterFile>("character_files", file, "id");
  }

  for (const revision of backup.revisions) {
    await restUpsert<CharacterRevision>("character_revisions", revision, "id");
  }

  await restInsert<AuditLogEvent>("audit_log_events", {
    character_id: character.id,
    action: "backup.restored",
    payload: {
      exportedAt: backup.exportedAt,
      restoredFiles: backup.binaryFiles.map((file) => file.storagePath),
    },
  });
}
