"use server";

import { refresh, revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { decideSubmission } from "@/services/business-decision";
import type { BusinessDecisionResult } from "@/types/admin";

/** Setujui / tolak pengajuan usaha (aturannya di services/business-decision). */
export async function decideBusinessSubmissionAction(request: { id: unknown; input: unknown }): Promise<BusinessDecisionResult> {
  await requireWorkspaceSession("admin");
  const result = await decideSubmission(request);
  if (result.ok) {
    // Antrean Ringkasan dan jumlah usaha di Kelola Akun & Peran ikut berubah
    revalidatePath(ADMIN_ROUTES.summary);
    revalidatePath(ADMIN_ROUTES.accounts);
    revalidatePath(ADMIN_ROUTES.history);
    refresh();
  }
  return result;
}
