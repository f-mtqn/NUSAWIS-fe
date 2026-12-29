"use server";

import { revalidatePath } from "next/cache";
import { coerceVisitorEntryInput } from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { apiErrorMessage } from "@/services/backend";
import { recordVisitorEntry } from "@/services/pengelola";
import type { VisitorEntryResult } from "@/types/pengelola";

export async function recordVisitorEntryAction(request: unknown): Promise<VisitorEntryResult> {
  const user = await requireWorkspaceSession("pengelola");
  const parsed = coerceVisitorEntryInput(request);
  if (!parsed.ok) return { ok: false, message: parsed.message };

  try {
    const saved = await recordVisitorEntry(parsed.input, user.name);
    revalidatePath(PENGELOLA_ROUTES.summary);
    revalidatePath(PENGELOLA_ROUTES.visitors);
    return { ok: true, ...saved };
  } catch (error) {
    return { ok: false, message: apiErrorMessage(error, "Pencatatan gagal disimpan. Periksa koneksi lalu coba lagi.") };
  }
}
