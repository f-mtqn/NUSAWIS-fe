"use server";

import { revalidatePath } from "next/cache";
import { coerceBusinessProfileInput, validateBusinessProfileInput } from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { ApiError } from "@/services/api";
import { apiErrorMessage } from "@/services/backend";
import { requireBusinessUser, saveBusinessProfile } from "@/services/pengusaha";
import type { SaveBusinessProfileResult } from "@/types/pengusaha";

/** Simpan Profil Usaha. Payload divalidasi ulang di server dengan batas yang sama dengan backend. */
export async function saveBusinessProfileAction(request: unknown): Promise<SaveBusinessProfileResult> {
  await requireBusinessUser();
  const input = coerceBusinessProfileInput(request);
  const errors = validateBusinessProfileInput(input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  try {
    await saveBusinessProfile(input);
    revalidatePath(PENGUSAHA_ROUTES.summary);
    revalidatePath(PENGUSAHA_ROUTES.profile);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (error) {
    const { category_id: categoryId, ...fields } = error instanceof ApiError ? error.details : {};
    return {
      ok: false,
      errors: categoryId ? { ...fields, categoryId } : fields,
      message: apiErrorMessage(error, "Profil usaha gagal disimpan. Periksa koneksi lalu coba lagi."),
    };
  }
}
