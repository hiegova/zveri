import "server-only";

import { createHash } from "node:crypto";
import {
  CHARACTER_SLUG,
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

export function sha256(buffer: Buffer) {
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
      `?character_id=eq.${character.id}&select=*&order=created_at.desc`,
    ),
  ]);

  return { character, files, revisions, auditEvents };
}

export async function getCharacterFile(
  kind: CharacterFile["kind"],
): Promise<CharacterFile | null> {
  const [character] = await restGet<Character>(
    "characters",
    `?slug=eq.${CHARACTER_SLUG}&select=id`,
  );

  if (!character) {
    return null;
  }

  const [file] = await restGet<CharacterFile>(
    "character_files",
    `?character_id=eq.${character.id}&kind=eq.${kind}&select=*`,
  );

  return file ?? null;
}

export async function saveCharacterFromForm(formData: FormData) {
  const storageBucket = await ensureStorageBucket();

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
      storageBucket,
      storagePath,
      new Blob([buffer], { type: contentType }),
      contentType,
    );

    const [fileRow] = await restUpsert<CharacterFile>(
      "character_files",
      {
        character_id: character.id,
        kind,
        bucket: storageBucket,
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

  const backup: BackupPackage = {
    version: 1,
    exportedAt: new Date().toISOString(),
    character: bundle.character,
    files: bundle.files,
    revisions: bundle.revisions,
    auditEvents: bundle.auditEvents,
    binaryFiles,
  };

  verifyBackupPackage(backup);
  return backup;
}

export function verifyBackupPackage(backup: BackupPackage) {
  if (backup.version !== 1) {
    throw new Error("Unsupported backup package version.");
  }

  const filesByKind = new Map(backup.files.map((file) => [file.kind, file]));

  for (const binaryFile of backup.binaryFiles) {
    const bytes = Buffer.from(binaryFile.base64, "base64");
    const metadata = filesByKind.get(binaryFile.kind);

    if (!metadata) {
      throw new Error(`Missing DB metadata for ${binaryFile.kind} file.`);
    }

    if (bytes.length !== binaryFile.sizeBytes) {
      throw new Error(`Size mismatch for ${binaryFile.storagePath}.`);
    }

    if (sha256(bytes) !== binaryFile.checksumSha256) {
      throw new Error(`Checksum mismatch for ${binaryFile.storagePath}.`);
    }

    if (
      metadata.storage_path !== binaryFile.storagePath ||
      metadata.checksum_sha256 !== binaryFile.checksumSha256 ||
      metadata.size_bytes !== binaryFile.sizeBytes
    ) {
      throw new Error(`DB metadata mismatch for ${binaryFile.storagePath}.`);
    }
  }

  if (backup.binaryFiles.length !== backup.files.length) {
    throw new Error(
      `Backup contains ${backup.files.length} file rows but ${backup.binaryFiles.length} binary files.`,
    );
  }
}

export async function verifyRestoredPackage(backup: BackupPackage) {
  const bundle = await getCharacterBundle();

  if (!bundle.character || bundle.character.id !== backup.character.id) {
    throw new Error("Restored character is missing or has a different id.");
  }

  for (const field of ["slug", "name", "summary", "description"] as const) {
    if (bundle.character[field] !== backup.character[field]) {
      throw new Error(`Restored character field mismatch: ${field}.`);
    }
  }

  if (JSON.stringify(bundle.character.metadata) !== JSON.stringify(backup.character.metadata)) {
    throw new Error("Restored character metadata does not match the backup.");
  }

  for (const expectedFile of backup.files) {
    const actualFile = bundle.files.find((file) => file.id === expectedFile.id);

    if (!actualFile) {
      throw new Error(`Restored file row is missing: ${expectedFile.kind}.`);
    }

    if (
      actualFile.storage_path !== expectedFile.storage_path ||
      actualFile.checksum_sha256 !== expectedFile.checksum_sha256 ||
      actualFile.size_bytes !== expectedFile.size_bytes
    ) {
      throw new Error(`Restored file metadata mismatch: ${expectedFile.kind}.`);
    }
  }

  for (const expectedRevision of backup.revisions) {
    if (!bundle.revisions.some((revision) => revision.id === expectedRevision.id)) {
      throw new Error(`Restored revision is missing: ${expectedRevision.id}.`);
    }
  }

  for (const expectedAuditEvent of backup.auditEvents) {
    if (!bundle.auditEvents.some((event) => event.id === expectedAuditEvent.id)) {
      throw new Error(`Restored audit event is missing: ${expectedAuditEvent.id}.`);
    }
  }

  for (const binaryFile of backup.binaryFiles) {
    const response = await downloadStorageObject(
      binaryFile.bucket,
      binaryFile.storagePath,
    );
    const bytes = Buffer.from(await response.arrayBuffer());

    if (
      bytes.length !== binaryFile.sizeBytes ||
      sha256(bytes) !== binaryFile.checksumSha256
    ) {
      throw new Error(`Restored binary checksum mismatch: ${binaryFile.storagePath}.`);
    }
  }
}

export async function restoreBackupPackage(backup: BackupPackage) {
  verifyBackupPackage(backup);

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

    const storedResponse = await downloadStorageObject(
      binaryFile.bucket,
      binaryFile.storagePath,
    );
    const storedBytes = Buffer.from(await storedResponse.arrayBuffer());

    if (sha256(storedBytes) !== binaryFile.checksumSha256) {
      throw new Error(`Stored object checksum mismatch for ${binaryFile.storagePath}.`);
    }
  }

  for (const file of backup.files) {
    await restUpsert<CharacterFile>("character_files", file, "id");
  }

  for (const revision of backup.revisions) {
    await restUpsert<CharacterRevision>("character_revisions", revision, "id");
  }

  for (const auditEvent of backup.auditEvents) {
    await restUpsert<AuditLogEvent>("audit_log_events", auditEvent, "id");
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
