import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { loadEnvConfig } from "@next/env";
import { createCliBackupComposition } from "@/src/composition/backup-cli";
import { createCliComposition } from "@/src/composition/cli";
import { assertTargetGuard } from "@/src/shared/config/target-guard";

loadEnvConfig(process.cwd());

const defaultAudioPath = "/Users/hiegova/Downloads/sample-15s.mp3";
const defaultImagePath = "/Users/hiegova/Downloads/237-536x354.jpg";

async function main() {
  const config = createCliComposition();
  const backupUseCases = createCliBackupComposition();
  assertTargetGuard({
    operation: "seed",
    requestedEnvironment: config.environment,
    expectedTargetFingerprint: config.expectedTargetFingerprint,
    observedTargetFingerprint: config.target,
  });
  const audioPath = process.argv[2] ?? defaultAudioPath;
  const imagePath = process.argv[3] ?? defaultImagePath;
  const [audioBytes, imageBytes] = await Promise.all([
    readFile(audioPath),
    readFile(imagePath),
  ]);

  const form = new FormData();
  form.set("name", "Google Drive backup media test");
  form.set("summary", "Supabase Storage media validation");
  form.set("description", "Backup verification with MP3 and JPG");
  form.set(
    "metadata",
    JSON.stringify({
      test: "supabase-storage-google-drive",
      files: [basename(audioPath), basename(imagePath)],
    }),
  );
  form.set(
    "audio",
    new File([audioBytes], basename(audioPath), { type: "audio/mpeg" }),
  );
  form.set(
    "image",
    new File([imageBytes], basename(imagePath), { type: "image/jpeg" }),
  );

  await backupUseCases.saveCharacterFromForm(form);
  const bundle = await backupUseCases.getCharacterBundle();
  const files = bundle.files.map(
    ({ kind, original_name, content_type, size_bytes, checksum_sha256 }) => ({
      kind,
      original_name,
      content_type,
      size_bytes,
      checksum_sha256,
    }),
  );
  const expected = new Map([
    [basename(audioPath), { size: audioBytes.length, checksum: backupUseCases.sha256(audioBytes) }],
    [basename(imagePath), { size: imageBytes.length, checksum: backupUseCases.sha256(imageBytes) }],
  ]);

  for (const file of files) {
    const source = expected.get(file.original_name);
    if (
      !source ||
      source.size !== file.size_bytes ||
      source.checksum !== file.checksum_sha256
    ) {
      throw new Error(`Supabase metadata mismatch for ${file.original_name}.`);
    }
  }

  console.log(
    JSON.stringify(
      {
        uploaded: true,
        character: bundle.character?.slug,
        files,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
