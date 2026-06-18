"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { restoreBackupPackage, saveCharacterFromForm } from "@/lib/backup";
import type { BackupPackage } from "@/lib/types";

export async function saveCharacterAction(formData: FormData) {
  await saveCharacterFromForm(formData);
  revalidatePath("/");
  redirect("/?saved=1");
}

export async function restoreBackupAction(formData: FormData) {
  const backupFile = formData.get("backup");

  if (!(backupFile instanceof File) || backupFile.size === 0) {
    throw new Error("Attach a backup JSON package first.");
  }

  const backup = JSON.parse(await backupFile.text()) as BackupPackage;
  await restoreBackupPackage(backup);
  revalidatePath("/");
  redirect("/?restored=1");
}
