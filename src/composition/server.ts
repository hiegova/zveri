import "server-only";

import { getServerConfig } from "@/src/shared/config";
import type { AuthPort, CharacterRepository, FileStorage, JobRepository } from "@/src/shared/application/ports";
import { unauthenticatedAuth } from "@/src/modules/identity-access/index.server";
import { CharacterUseCases } from "@/src/modules/characters/index.server";
import { PostgrestCharacterRepository } from "@/infrastructure/postgres/characters";
import { PostgrestJobRepository } from "@/infrastructure/postgres/jobs";
import { createBackupComposition } from "@/src/composition/backup";
import type { BackupUseCases } from "@/src/modules/backup/index.server";
import { supabaseFileStorage } from "@/infrastructure/storage/supabase-storage";

export type ServerComposition = {
  auth: AuthPort;
  characters: CharacterUseCases;
  jobs: JobRepository;
  backup: BackupUseCases;
  fileStorage: FileStorage;
};

export function createServerComposition(overrides: { auth?: AuthPort; characters?: CharacterRepository; jobs?: JobRepository; fileStorage?: FileStorage } = {}): ServerComposition {
  getServerConfig();
  return {
    auth: overrides.auth ?? unauthenticatedAuth,
    characters: new CharacterUseCases(overrides.characters ?? new PostgrestCharacterRepository()),
    jobs: overrides.jobs ?? new PostgrestJobRepository(),
    backup: createBackupComposition(),
    fileStorage: overrides.fileStorage ?? supabaseFileStorage,
  };
}
