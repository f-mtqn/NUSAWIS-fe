"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { revalidatePath } from "next/cache";
import { coerceVisitorEntryInput } from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { recordVisitorEntry } from "@/services/pengelola";
import type { VisitorEntryResult } from "@/types/pengelola";

/**
 * Server Action Input Pengunjung. Payload divalidasi ulang di server karena
 * Server Action bisa dipanggil langsung. Service memeriksa ulang jumlah keluar
 * terhadap jumlah pengunjung di dalam saat ini agar data tidak negatif.
 */
export async function recordVisitorEntryAction(request: unknown): Promise<VisitorEntryResult> {
  await requireWorkspaceSession("pengelola");
  const parsed = coerceVisitorEntryInput(request);
  if (!parsed.ok) return { ok: false, message: parsed.message };

  try {
    const result = await recordVisitorEntry(parsed.input);
    revalidatePath(PENGELOLA_ROUTES.summary);
    revalidatePath(PENGELOLA_ROUTES.visitors);
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("VALIDATION:")) return { ok: false, message: message.slice(11).trim() };
    if (message.startsWith("NOT_FOUND:")) return { ok: false, message: message.slice(10).trim() };
    return { ok: false, message: "Pencatatan gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
}
