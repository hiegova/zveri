export type {
  Character,
  CharacterCreateInput,
  CharacterPatchInput,
  CharacterStatus,
} from "@/src/shared/types/index.types";

export type LocalizedCharacterText = {
  characterId: string;
  locale: string;
  name: string;
  summary: string;
  description: string;
};
