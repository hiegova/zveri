import { DomainError } from "@/src/shared/errors/domain-error";
import { parseLimit } from "@/src/shared/application/validation";
import { decodeCharacterCursor } from "@/src/shared/application/pagination";
import type { CharacterRepository, RequestContext } from "@/src/shared/application/ports";
import type { CharacterCreateInput, CharacterId, CharacterPatchInput } from "@/src/shared/types/index.types";

function characterId(value: string): CharacterId {
  if (!/^[0-9a-f-]{36}$/i.test(value)) {
    throw new DomainError("malformed_request", "characterId must be a UUID.");
  }
  return value as CharacterId;
}

export class CharacterUseCases {
  constructor(private readonly repository: CharacterRepository) {}

  list(context: RequestContext, cursor: string | undefined, limitValue: string | null) {
    return this.repository.list({
      workspaceId: context.identity.workspaceId,
      cursor: decodeCharacterCursor(cursor ?? null),
      limit: parseLimit(limitValue),
    });
  }

  create(context: RequestContext, input: CharacterCreateInput) {
    return this.repository.create(context.identity.workspaceId, input);
  }

  async get(context: RequestContext, id: string) {
    const character = await this.repository.get(context.identity.workspaceId, characterId(id));
    if (!character) throw new DomainError("not_found", "Character was not found.");
    return character;
  }

  async update(context: RequestContext, id: string, version: number, input: CharacterPatchInput) {
    if (!Number.isInteger(version) || version < 0) {
      throw new DomainError("precondition_failed", "A non-negative version is required.");
    }
    const character = await this.repository.update(context.identity.workspaceId, characterId(id), version, input);
    if (!character) throw new DomainError("precondition_failed", "Character version is stale or the character was not found.");
    return character;
  }
}
