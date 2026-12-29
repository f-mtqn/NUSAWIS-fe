"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { revalidatePath } from "next/cache";
import {
  coerceDestinationFormInput,
  validateDestinationForm,
} from "@/lib/admin-destination-form";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { getDestinationFormOptions, saveDestination, similarDestinations } from "@/services/admin";
import { ApiError } from "@/services/api";
import { apiErrorMessage } from "@/services/backend";
import type { SaveDestinationResult } from "@/types/admin";

/**
 * Simpan destinasi (buat baru / ubah).
 * Payload divalidasi ulang di server karena Server Action bisa dipanggil langsung.
 * Nama mirip (diperiksa backend saat membuat) menjadi peringatan, kecuali `confirmDuplicate` = true.
 */
export async function saveDestinationAction(request: {
  id?: unknown;
  input: unknown;
  confirmDuplicate?: unknown;
}): Promise<SaveDestinationResult> {
  await requireWorkspaceSession("admin");
  const id = typeof request.id === "string" && request.id.length > 0 && request.id.length <= 64 ? request.id : undefined;
  if (request.id !== undefined && !id) {
    return { ok: false, reason: "not_found", message: "Destinasi yang diubah tidak valid." };
  }

  try {
    const input = coerceDestinationFormInput(request.input);
    const options = await getDestinationFormOptions(id);
    const errors = validateDestinationForm(input, options);
    if (Object.keys(errors).length > 0) return { ok: false, reason: "validation", errors };

    const saved = await saveDestination(input, options, id, request.confirmDuplicate === true);
    revalidatePath(ADMIN_ROUTES.destinations);
    revalidatePath(ADMIN_ROUTES.summary);
    revalidatePath(ADMIN_ROUTES.history);
    return { ok: true, ...saved };
  } catch (error) {
    const candidates = await similarDestinations(error).catch(() => null);
    if (candidates?.length) return { ok: false, reason: "duplicate", candidates };
    const message = apiErrorMessage(error, "Destinasi gagal disimpan. Coba lagi.");
    return { ok: false, reason: error instanceof ApiError && error.status === 404 ? "not_found" : "error", message };
  }
}
