import type { FileStorage } from "@/src/shared/application/ports";
import { downloadStorageObject, uploadStorageObject } from "@/lib/supabase-rest";
import { assertStableObjectKey } from "@/src/shared/config/storage";

export const supabaseFileStorage: FileStorage = {
  async put(input) {
    await uploadStorageObject(input.bucket, assertStableObjectKey(input.objectKey), input.body, input.contentType);
  },
  get(input) {
    return downloadStorageObject(input.bucket, assertStableObjectKey(input.objectKey));
  },
};
