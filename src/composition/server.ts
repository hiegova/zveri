import "server-only";

import { getServerConfig } from "@/src/shared/config";
import type { AuthPort, CharacterRepository, JobRepository } from "@/src/shared/application/ports";
import { unauthenticatedAuth } from "@/src/modules/identity-access/index.server";
import { CharacterUseCases } from "@/src/modules/characters/index.server";
import { PostgrestCharacterRepository } from "@/infrastructure/postgres/characters";
import { PostgrestJobRepository } from "@/infrastructure/postgres/jobs";
import { createBackupComposition } from "@/src/composition/backup";
import type { BackupUseCases } from "@/src/modules/backup/index.server";

export type ServerComposition = {
  auth: AuthPort;
  characters: CharacterUseCases;
  jobs: JobRepository;
  backup: BackupUseCases;
};

export function createServerComposition(overrides: { auth?: AuthPort; characters?: CharacterRepository; jobs?: JobRepository } = {}): ServerComposition {
  getServerConfig();
  return {
    auth: overrides.auth ?? unauthenticatedAuth,
    characters: new CharacterUseCases(overrides.characters ?? new PostgrestCharacterRepository()),
    jobs: overrides.jobs ?? new PostgrestJobRepository(),
    backup: createBackupComposition(),
  };
}
