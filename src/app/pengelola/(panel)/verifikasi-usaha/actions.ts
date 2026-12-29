"use server";

import { refresh, revalidatePath } from "next/cache";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { decideSubmission } from "@/services/business-decision";
import type { BusinessDecisionResult } from "@/types/admin";

/** Setujui / tolak pengajuan usaha (aturannya di services/business-decision). */
export async function decideBusinessSubmissionAction(request: { id: unknown; input: unknown }): Promise<BusinessDecisionResult> {
  await requireWorkspaceSession("pengelola");
  const result = await decideSubmission(request);
  if (result.ok) {
    revalidatePath(PENGELOLA_ROUTES.summary);
    refresh();
  }
  return result;
}
