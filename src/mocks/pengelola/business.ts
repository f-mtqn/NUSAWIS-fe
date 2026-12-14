/**
 * Adaptasi data Verifikasi Usaha admin untuk area Pengelola Wisata.
 *
 * Cakupan sengaja dibatasi pada pengajuan desain (MOCK_FEATURED_SUBMISSION_IDS)
 * yang terkait destinasi pengelola, sehingga Taman Lembah Aruna menampilkan
 * tepat 1 PENDING · 1 APPROVED · 1 REJECTED. Status terbaru tetap dibaca dari
 * store admin agar keputusan di panel admin ikut tercermin.
 */
import { getMockAccountStore } from "@/mocks/admin/accounts";
import {
  MOCK_FEATURED_SUBMISSION_IDS,
  getMockSubmissionStore,
  type BusinessSubmissionRecord,
} from "@/mocks/admin/business-submissions";
import { getMockDestinationStore } from "@/mocks/admin/destinations";
import { getMockMasterDataStore } from "@/mocks/admin/master-data";
import type { BusinessSubmissionDetail, BusinessSubmissionRow } from "@/types/pengelola";
import type { BusinessSubmissionStatus } from "@/types/admin";

const STATUS_ORDER: Record<BusinessSubmissionStatus, number> = { PENDING: 0, APPROVED: 1, REJECTED: 2 };

function managedRecords(destinationId: string): BusinessSubmissionRecord[] {
  const featured = new Set(MOCK_FEATURED_SUBMISSION_IDS);
  return getMockSubmissionStore()
    .filter((record) => featured.has(record.id) && record.destinationId === destinationId)
    .sort(
      (a, b) =>
        STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || Date.parse(b.submittedAt) - Date.parse(a.submittedAt)
    );
}

function toRow(record: BusinessSubmissionRecord): BusinessSubmissionRow {
  const owner = getMockAccountStore().find((a) => a.id === record.ownerId);
  const category = getMockMasterDataStore().categories.find((c) => c.id === record.categoryId);
  return {
    id: record.id,
    businessName: record.businessName,
    category: category?.name ?? record.categoryId,
    ownerName: owner?.name ?? "Akun dihapus",
    submittedAt: record.submittedAt,
    status: record.status,
  };
}

export function getMockManagedBusinessRows(destinationId: string): BusinessSubmissionRow[] {
  return managedRecords(destinationId).map(toRow);
}

export function getMockManagedBusinessDetail(id: string): BusinessSubmissionDetail | null {
  const record = getMockSubmissionStore().find((s) => s.id === id);
  if (!record || !MOCK_FEATURED_SUBMISSION_IDS.includes(record.id)) return null;

  const owner = getMockAccountStore().find((a) => a.id === record.ownerId);
  const destination = getMockDestinationStore().find((d) => d.id === record.destinationId);
  if (!destination) return null;

  return {
    ...toRow(record),
    description: record.description,
    address: record.address,
    phone: record.phone,
    owner: { name: owner?.name ?? "Akun dihapus", email: owner?.email ?? "-" },
    photos: record.photos.map((photo) => ({ ...photo })),
    destinationName: destination.name,
    decision: record.decision
      ? {
          status: record.decision.status,
          decidedAt: record.decision.decidedAt,
          reason: record.decision.reason,
        }
      : undefined,
  };
}
