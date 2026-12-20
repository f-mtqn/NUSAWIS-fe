"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { refresh, revalidatePath } from "next/cache";
import { coerceDecisionInput, isSubmissionId } from "@/lib/admin-business-verification";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { decideBusinessSubmission, getBusinessSubmissionDetail } from "@/services/admin";
import type { BusinessDecisionResult } from "@/types/admin";

/*
 * Server Action Verifikasi Usaha. Payload divalidasi ulang di server memakai aturan
 * yang sama dengan klien (keempat pemeriksaan untuk menyetujui, alasan wajib untuk
 * menolak). Pengajuan yang sudah diputus tidak dapat diubah lagi.
 */

function toFailure(error: unknown): BusinessDecisionResult {
  const message = error instanceof Error ? error.message : "";
  if (message.startsWith("NOT_FOUND:")) return { ok: false, reason: "not_found", message: message.slice(10).trim() };
  if (message.startsWith("CONFLICT:")) return { ok: false, reason: "conflict", message: message.slice(9).trim() };
  return { ok: false, reason: "error", message: "Keputusan gagal disimpan. Periksa koneksi lalu coba lagi." };
}

export async function decideBusinessSubmissionAction(request: { id: unknown; input: unknown }): Promise<BusinessDecisionResult> {
  await requireWorkspaceSession("admin");
  if (!isSubmissionId(request.id)) return { ok: false, reason: "not_found", message: "Pengajuan tidak valid." };
  const parsed = coerceDecisionInput(request.input);
  if (!parsed.ok) return { ok: false, reason: "validation", message: parsed.message, field: parsed.field };

  try {
    const submission = await getBusinessSubmissionDetail(request.id);
    if (!submission) return { ok: false, reason: "not_found", message: "Pengajuan tidak ditemukan atau sudah dihapus." };
    if (submission.status !== "PENDING") {
      return { ok: false, reason: "conflict", message: "Pengajuan ini sudah diputus sebelumnya dan tidak dapat diubah." };
    }

    const { status } = await decideBusinessSubmission(submission.id, parsed.input);

    // Antrean Ringkasan dan jumlah usaha di Kelola Akun & Peran ikut berubah
    revalidatePath(ADMIN_ROUTES.summary);
    revalidatePath(ADMIN_ROUTES.accounts);
    revalidatePath(ADMIN_ROUTES.history);
    refresh();

    const { businessName, owner } = submission;
    return {
      ok: true,
      status,
      message:
        status === "APPROVED"
          ? owner.approvedCount === 0
            ? `${businessName} disetujui. ${owner.name} kini tercatat sebagai Pelaku Usaha.`
            : `${businessName} disetujui dan ditambahkan ke usaha milik ${owner.name}.`
          : `${businessName} ditolak. Alasan penolakan dikirim kepada ${owner.name}.`,
    };
  } catch (error) {
    return toFailure(error);
  }
}
