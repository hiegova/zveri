import type { BackupPackage, CharacterFile } from "@/lib/types";
import {
  createBackupPackage,
  getCharacterBundle,
  getCharacterFile,
  restoreBackupPackage,
  saveCharacterFromForm,
  sha256,
  verifyBackupPackage,
  verifyRestoredPackage,
} from "@/lib/backup";
import type { BackupPort } from "@/src/shared/application/ports";

/** Compatibility adapter for the PoC storage format while the application port remains stable. */
export class LegacyBackupAdapter implements BackupPort {
  create() {
    return createBackupPackage();
  }

  restore(input: unknown) {
    return restoreBackupPackage(input as BackupPackage);
  }

  verify(input: unknown) {
    verifyBackupPackage(input as BackupPackage);
  }

  verifyRestored(input: unknown) {
    return verifyRestoredPackage(input as BackupPackage);
  }

  getCharacterBundle() {
    return getCharacterBundle();
  }

  getCharacterFile(kind: CharacterFile["kind"]) {
    return getCharacterFile(kind);
  }

  saveCharacterFromForm(formData: FormData) {
    return saveCharacterFromForm(formData);
  }

  sha256(buffer: Uint8Array) {
    return sha256(Buffer.from(buffer));
  }
}
