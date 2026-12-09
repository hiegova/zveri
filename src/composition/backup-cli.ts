import { LegacyBackupAdapter } from "@/infrastructure/backup/legacy-backup-adapter";
import { BackupUseCases } from "@/src/modules/backup/application/backup-use-cases";

/** Node-safe composition boundary for legacy backup/media CLI commands. */
export function createCliBackupComposition() {
  return new BackupUseCases(new LegacyBackupAdapter());
}
