"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { revalidatePath } from "next/cache";
import {
  coerceDestinationInfoInput,
  hasInfoErrors,
  validateDestinationInfoInput,
} from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { saveDestinationInfo } from "@/services/pengelola";
import type { SaveDestinationInfoResult } from "@/types/pengelola";

/**
 * Server Action Update Info Wisata. Validasi yang sama dengan klien dijalankan
 * ulang di server (wajib isi, harga ≥ 0, harga minimum ≤ maksimum, jam tutup
 * setelah jam buka).
 */
export async function saveDestinationInfoAction(request: unknown): Promise<SaveDestinationInfoResult> {
  await requireWorkspaceSession("pengelola");
  const parsed = coerceDestinationInfoInput(request);
  if (!parsed.ok) return { ok: false, errors: parsed.errors, message: parsed.message };

  const errors = validateDestinationInfoInput(parsed.input);
  if (hasInfoErrors(errors)) return { ok: false, errors };

  try {
    const saved = await saveDestinationInfo(parsed.input);
    revalidatePath(PENGELOLA_ROUTES.summary);
    revalidatePath(PENGELOLA_ROUTES.info);
    return { ok: true, savedAt: saved.savedAt };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("NOT_FOUND:")) {
      return { ok: false, errors: {}, message: message.slice(10).trim() };
    }
    return { ok: false, errors: {}, message: "Informasi gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
}
