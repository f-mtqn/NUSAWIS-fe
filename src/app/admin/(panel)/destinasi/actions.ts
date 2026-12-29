"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { refresh, revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { updateDestinationStatuses } from "@/services/admin";
import { apiErrorMessage } from "@/services/backend";
import type { DestinationStatus, DestinationStatusActionResult } from "@/types/admin";

const STATUSES: DestinationStatus[] = ["DRAFT", "VERIFIED", "PUBLISHED"];
const MAX_IDS = 100;

/**
 * Ubah status satu/beberapa destinasi lalu segarkan halaman.
 * Input divalidasi ulang di server karena Server Action bisa dipanggil langsung.
 */
export async function updateDestinationStatusesAction(input: {
  ids: unknown;
  status: unknown;
}): Promise<DestinationStatusActionResult> {
  await requireWorkspaceSession("admin");
  const { ids, status } = input;

  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > MAX_IDS ||
    !ids.every((id): id is string => typeof id === "string" && id.length > 0 && id.length <= 64)
  ) {
    return { ok: false, message: "Pilih minimal satu destinasi yang valid." };
  }
  if (!STATUSES.includes(status as DestinationStatus)) {
    return { ok: false, message: "Status tujuan tidak dikenal." };
  }

  try {
    const result = await updateDestinationStatuses({ ids: [...new Set(ids)], status: status as DestinationStatus });
    // Perubahan status tercatat di Riwayat Perubahan
    revalidatePath(ADMIN_ROUTES.history);
    refresh();
    return { ok: true, ...result };
  } catch (error) {
    return { ok: false, message: apiErrorMessage(error, "Status gagal diperbarui. Coba lagi.") };
  }
}
