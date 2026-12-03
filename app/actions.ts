"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { saveCharacterFromForm } from "@/lib/backup";
import { createServerComposition } from "@/src/composition/server";
import type { BackupPackage } from "@/lib/types";
import { DomainError } from "@/src/shared/errors/domain-error";

export async function saveCharacterAction(formData: FormData) {
  try {
    await saveCharacterFromForm(formData);
  } catch (error) {
    if (error instanceof DomainError) throw error;
    throw new DomainError("internal_error", "The character could not be saved.", { cause: error });
  }
  revalidatePath("/");
  redirect("/?saved=1");
}

export async function restoreBackupAction(formData: FormData) {
  const backupFile = formData.get("backup");

  if (!(backupFile instanceof File) || backupFile.size === 0) {
    throw new DomainError("validation_failed", "Attach a backup JSON package first.");
  }

  try {
    const backup = JSON.parse(await backupFile.text()) as BackupPackage;
    await createServerComposition().backup.restore(backup);
  } catch (error) {
    if (error instanceof DomainError) throw error;
    throw new DomainError("internal_error", "The backup could not be restored.", { cause: error });
  }
  revalidatePath("/");
  redirect("/?restored=1");
}
