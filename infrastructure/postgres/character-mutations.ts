import { DomainError } from "@/src/shared/errors/domain-error";
import type { UnitOfWork } from "@/src/shared/application/ports";
import type { CharacterId, CharacterPatchInput, WorkspaceId } from "@/src/shared/types/index.types";

type CharacterMutation = {
  workspaceId: WorkspaceId;
  characterId: CharacterId;
  version: number;
  input: CharacterPatchInput;
  actorSubject: string;
  requestId: string;
};

export class AtomicCharacterMutationWriter {
  constructor(private readonly unitOfWork: UnitOfWork) {}

  update(input: CharacterMutation) {
    return this.unitOfWork.run(async (transaction) => {
      const result = await transaction.query<{ id: string; version: number }>(
        `update public.characters
         set name = coalesce($4, name), summary = coalesce($5, summary),
             description = coalesce($6, description), metadata = coalesce($7, metadata),
             version = version + 1, updated_at = now()
         where workspace_id = $1 and id = $2 and version = $3
         returning id, version`,
        [input.workspaceId, input.characterId, input.version, input.input.name ?? null, input.input.summary ?? null, input.input.description ?? null, input.input.metadata ?? null],
      );
      const row = result.rows[0];
      if (!row) throw new DomainError("precondition_failed", "Character version is stale or the character was not found.");

      await transaction.query(
        `insert into public.character_revisions (workspace_id, character_id, revision_number, snapshot, actor_subject)
         select workspace_id, id, version, jsonb_build_object('character', to_jsonb(public.characters.*)), $4
         from public.characters where workspace_id = $1 and id = $2`,
        [input.workspaceId, input.characterId, input.version, input.actorSubject],
      );
      await transaction.query(
        `insert into public.audit_log_events (workspace_id, character_id, action, actor_subject, correlation_id, payload)
         values ($1, $2, 'character.updated', $3, $4, $5)`,
        [input.workspaceId, input.characterId, input.actorSubject, input.requestId, input.input],
      );
      return row;
    });
  }
}
