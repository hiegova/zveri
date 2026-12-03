import type { BackupPackage } from "@/lib/types";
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
}
