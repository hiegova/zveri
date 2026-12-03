import "server-only";

import { LegacyBackupAdapter } from "@/infrastructure/backup/legacy-backup-adapter";
import { BackupUseCases } from "@/src/modules/backup/index.server";

export function createBackupComposition() {
  return new BackupUseCases(new LegacyBackupAdapter());
}
