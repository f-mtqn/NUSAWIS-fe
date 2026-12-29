"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { refresh, revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { deleteDestination, restoreDestination, updateDestinationStatuses } from "@/services/admin";
import { apiErrorMessage } from "@/services/backend";
import type { DestinationActionResult, DestinationStatus, DestinationStatusActionResult } from "@/types/admin";
import { isUuid } from "@/utils/uuid";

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

async function runOnDestination(
  id: unknown,
  run: (id: string) => Promise<void>,
  fallback: string
): Promise<DestinationActionResult> {
  await requireWorkspaceSession("admin");
  if (!isUuid(id)) return { ok: false, message: "Destinasi tidak valid." };
  try {
    await run(id);
    revalidatePath(ADMIN_ROUTES.history);
    refresh();
    return { ok: true };
  } catch (error) {
    return { ok: false, message: apiErrorMessage(error, fallback) };
  }
}

export async function deleteDestinationAction(input: { id: unknown }): Promise<DestinationActionResult> {
  return runOnDestination(input.id, deleteDestination, "Destinasi gagal dihapus. Coba lagi.");
}

export async function restoreDestinationAction(input: { id: unknown }): Promise<DestinationActionResult> {
  return runOnDestination(input.id, restoreDestination, "Destinasi gagal dipulihkan. Coba lagi.");
}
