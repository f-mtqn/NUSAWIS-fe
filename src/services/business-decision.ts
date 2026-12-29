import { coerceDecisionInput, isSubmissionId } from "@/lib/admin-business-verification";
import { decideBusinessSubmission, getBusinessSubmissionDetail } from "@/services/admin";
import { ApiError } from "@/services/api";
import { apiErrorMessage } from "@/services/backend";
import type { BusinessDecisionResult } from "@/types/admin";

/*
 * Memutus pengajuan usaha; dipakai Server Action Admin dan Pengelola. Payload divalidasi
 * ulang di server (alasan wajib untuk menolak). Pengajuan yang sudah diputus tidak dapat
 * diubah lagi; backend menolaknya dengan 409. Sesi diperiksa oleh pemanggil.
 */

function toFailure(error: unknown): BusinessDecisionResult {
  const message = apiErrorMessage(error, "Keputusan gagal disimpan. Periksa koneksi lalu coba lagi.");
  if (error instanceof ApiError) {
    if (error.status === 404) return { ok: false, reason: "not_found", message };
    if (error.status === 409) return { ok: false, reason: "conflict", message };
    if (error.details.reject_reason) return { ok: false, reason: "validation", message, field: "reason" };
    if (error.details.destination_id) return { ok: false, reason: "validation", message, field: "destination" };
  }
  return { ok: false, reason: "error", message };
}

export async function decideSubmission(request: { id: unknown; input: unknown }): Promise<BusinessDecisionResult> {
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
    const { businessName, owner } = submission;
    return {
      ok: true,
      status,
      message:
        status === "APPROVED"
          ? `${businessName} disetujui. ${owner.name} kini tercatat sebagai Pelaku Usaha.`
          : `${businessName} ditolak. ${owner.name} dapat membaca alasannya di halaman usahanya.`,
    };
  } catch (error) {
    return toFailure(error);
  }
}
