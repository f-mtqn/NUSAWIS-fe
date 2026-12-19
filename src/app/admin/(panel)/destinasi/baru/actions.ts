"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { revalidatePath } from "next/cache";
import {
  coerceDestinationFormInput,
  validateDestinationForm,
} from "@/lib/admin-destination-form";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import {
  findDuplicateDestinations,
  getDestinationFormOptions,
  saveDestination,
} from "@/services/admin";
import type { SaveDestinationResult } from "@/types/admin";

/**
 * Simpan destinasi (buat baru / ubah).
 * Payload divalidasi ulang di server karena Server Action bisa dipanggil langsung.
 * Duplikat nama/alamat dikembalikan sebagai peringatan, kecuali `confirmDuplicate` = true.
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
    const errors = validateDestinationForm(input, await getDestinationFormOptions(undefined, id));
    if (Object.keys(errors).length > 0) return { ok: false, reason: "validation", errors };

    if (request.confirmDuplicate !== true) {
      const candidates = await findDuplicateDestinations({ name: input.name, address: input.address, excludeId: id });
      if (candidates.length > 0) return { ok: false, reason: "duplicate", candidates };
    }

    const saved = await saveDestination(input, id);
    revalidatePath(ADMIN_ROUTES.destinations);
    revalidatePath(ADMIN_ROUTES.summary);
    revalidatePath(ADMIN_ROUTES.history);
    return { ok: true, ...saved };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("NOT_FOUND")) {
      return { ok: false, reason: "not_found", message: message.replace(/^NOT_FOUND:\s*/, "") };
    }
    return { ok: false, reason: "error", message: message || "Destinasi gagal disimpan. Coba lagi." };
  }
}
