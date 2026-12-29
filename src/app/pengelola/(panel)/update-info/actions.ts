"use server";

import { revalidatePath } from "next/cache";
import {
  coerceDestinationInfoInput,
  hasInfoErrors,
  validateDestinationInfoInput,
} from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { ApiError } from "@/services/api";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { apiErrorMessage } from "@/services/backend";
import { saveDestinationInfo } from "@/services/pengelola";
import type { DestinationInfoErrors, SaveDestinationInfoResult } from "@/types/pengelola";

/** Nama field backend → nama field form */
const FIELD_ERRORS: Record<string, keyof DestinationInfoErrors> = {
  description: "description",
  open_hours: "operatingDays",
  contact: "contact",
  price_min: "priceMin",
  price_max: "priceMax",
  facilities: "facilities",
};

/**
 * Server Action Update Info Wisata. Validasi yang sama dengan klien dijalankan
 * ulang di server (batas panjang, nomor telepon, harga minimum ≤ maksimum, jam
 * tutup setelah jam buka).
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
    const fields = error instanceof ApiError ? error.details : {};
    return {
      ok: false,
      errors: Object.fromEntries(Object.entries(FIELD_ERRORS).flatMap(([key, field]) => (fields[key] ? [[field, fields[key]]] : []))),
      message: apiErrorMessage(error, "Informasi gagal disimpan. Periksa koneksi lalu coba lagi."),
    };
  }
}
