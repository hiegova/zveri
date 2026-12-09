import type { BackupPackage, CharacterBundle, CharacterFile } from "@/lib/types";
import type { BackupPort } from "@/src/shared/application/ports";

export class BackupUseCases {
  constructor(private readonly backup: BackupPort) {}

  async create(): Promise<BackupPackage> {
    return (await this.backup.create()) as BackupPackage;
  }

  restore(input: BackupPackage) {
    return this.backup.restore(input);
  }

  verify(input: BackupPackage) {
    return this.backup.verify(input);
  }

  verifyRestored(input: BackupPackage) {
    return this.backup.verifyRestored(input);
  }

  /** Compatibility entry points for the existing single-character media UI and CLI. */
  getCharacterBundle(): Promise<CharacterBundle> {
    return this.backup.getCharacterBundle() as Promise<CharacterBundle>;
  }

  async getCharacterFile(kind: CharacterFile["kind"]): Promise<CharacterFile | null> {
    return (await this.backup.getCharacterFile(kind)) as CharacterFile | null;
  }

  saveCharacterFromForm(formData: FormData) {
    return this.backup.saveCharacterFromForm(formData);
  }

  sha256(buffer: Uint8Array) {
    return this.backup.sha256(buffer);
  }
}
