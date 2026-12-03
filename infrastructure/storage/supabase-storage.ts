import type { FileStorage } from "@/src/shared/application/ports";
import { downloadStorageObject, uploadStorageObject } from "@/lib/supabase-rest";

export const supabaseFileStorage: FileStorage = {
  async put(input) {
    await uploadStorageObject(input.bucket, input.objectKey, input.body, input.contentType);
  },
  get(input) {
    return downloadStorageObject(input.bucket, input.objectKey);
  },
};
