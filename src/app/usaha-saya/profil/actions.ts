"use server";

import { revalidatePath } from "next/cache";
import {
  coerceBusinessProfileInput,
  validateBusinessProfileInput,
} from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { saveBusinessProfile } from "@/services/pengusaha";
import type { SaveBusinessProfileResult } from "@/types/pengusaha";

/**
 * Server Action Profil Usaha. Payload divalidasi ulang di server (wajib isi,
 * batas panjang, serta tipe/ukuran foto).
 */
export async function saveBusinessProfileAction(request: unknown): Promise<SaveBusinessProfileResult> {
  const parsed = coerceBusinessProfileInput(request);
  if (!parsed.ok) return { ok: false, errors: parsed.errors, message: parsed.message };

  const errors = validateBusinessProfileInput(parsed.input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  try {
    const saved = await saveBusinessProfile(parsed.input);
    revalidatePath(PENGUSAHA_ROUTES.summary);
    revalidatePath(PENGUSAHA_ROUTES.profile);
    return { ok: true, savedAt: saved.savedAt };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("NOT_FOUND:")) {
      return { ok: false, errors: {}, message: message.slice(10).trim() };
    }
    return { ok: false, errors: {}, message: "Profil usaha gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
}
