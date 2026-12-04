/**
 * Kontrak data area Admin.
 * Bentuk ini dipakai bersama oleh mock (src/mocks/admin) dan nanti oleh respons API,
 * sehingga komponen UI tidak perlu berubah saat backend sudah siap.
 * Semua tanggal berupa string ISO 8601.
 */

/* ---------- Umum ---------- */

export type DestinationStatus = "DRAFT" | "VERIFIED" | "PUBLISHED";
export type BusinessSubmissionStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AdminProfile {
  id: string;
  name: string;
  role: "ADMIN";
  /** mis. "Pemerintah / Diskominfo" */
  organization: string;
}

export interface ReportingPeriod {
  /** id stabil untuk query string, mis. "2026-10-20_2026-10-26" */
  id: string;
  start: string;
  end: string;
}

/* ---------- Ringkasan ---------- */

export interface DailyValue {
  date: string;
  value: number;
}

export interface CategoryVisits {
  id: string;
  name: string;
  visits: number;
}

export interface DestinationReviewItem {
  id: string;
  name: string;
  district: string;
  status: Exclude<DestinationStatus, "PUBLISHED">;
  /** Hal yang perlu ditinjau, mis. "Koordinat belum lengkap" */
  reviewNote: string;
  updatedAt: string;
}

export interface BusinessSubmissionItem {
  id: string;
  businessName: string;
  ownerName: string;
  destinationName: string;
  submittedAt: string;
  status: BusinessSubmissionStatus;
}

export interface AdminSummary {
  period: ReportingPeriod;
  /** Periode lain yang bisa dipilih pada filter */
  availablePeriods: ReportingPeriod[];
  /** Waktu data wilayah terakhir diperbarui */
  updatedAt: string;

  destinations: {
    total: number;
    byStatus: Record<DestinationStatus, number>;
    /** Data kumulatif per tanggal ini */
    asOf: string;
  };
  pendingBusinesses: {
    total: number;
    asOf: string;
  };
  activeUsers: {
    /** Jumlah akun unik dengan aktivitas dalam periode */
    total: number;
    previousTotal?: number;
  };
  searches: {
    total: number;
    previousTotal?: number;
    daily: DailyValue[];
  };
  visits: {
    total: number;
    previousTotal?: number;
    daily: DailyValue[];
  };
  topCategories: CategoryVisits[];
  reviewQueue: {
    /** Total destinasi belum terbit (DRAFT + VERIFIED) */
    total: number;
    items: DestinationReviewItem[];
  };
  businessQueue: {
    pendingTotal: number;
    items: BusinessSubmissionItem[];
  };
}

export interface AdminSummaryQuery {
  periodId?: string;
}

/* ---------- Kelola Destinasi ---------- */

/** Opsi data referensi (kategori, kecamatan, dll.) */
export interface ReferenceOption {
  id: string;
  name: string;
}

export interface DestinationListItem {
  id: string;
  name: string;
  /** Alamat lengkap; pencarian mencakup nama dan alamat */
  address: string;
  category: ReferenceOption;
  /** Kecamatan */
  district: ReferenceOption;
  status: DestinationStatus;
  updatedAt: string;
  updatedBy: Pick<AdminProfile, "id" | "name">;
}

/** "UNPUBLISHED" = DRAFT + VERIFIED (dipakai tautan dari Ringkasan) */
export type DestinationStatusFilter = "ALL" | "UNPUBLISHED" | DestinationStatus;

export interface DestinationListQuery {
  search?: string;
  categoryId?: string;
  districtId?: string;
  status?: DestinationStatusFilter;
  /** Dimulai dari 1 */
  page?: number;
  pageSize?: number;
}

export interface Paginated<T> {
  items: T[];
  /** Halaman aktif (sudah dibatasi 1..totalPages) */
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface DestinationListResult extends Paginated<DestinationListItem> {
  /** Jumlah per status setelah filter pencarian/kategori/kecamatan, sebelum filter status */
  statusCounts: Record<DestinationStatus, number> & { ALL: number };
  /** Total seluruh destinasi dalam cakupan admin, tanpa filter apa pun */
  scopeTotal: number;
}

export interface DestinationFilterOptions {
  categories: ReferenceOption[];
  districts: ReferenceOption[];
}

export interface BulkStatusUpdateInput {
  ids: string[];
  status: DestinationStatus;
}

export interface BulkStatusUpdateResult {
  /** Destinasi yang statusnya berubah */
  updatedIds: string[];
  /** Dilewati karena statusnya sudah sama atau id tidak ditemukan */
  skippedIds: string[];
}

/** Hasil Server Action perubahan status (dikirim ke klien) */
export type DestinationStatusActionResult =
  | ({ ok: true } & BulkStatusUpdateResult)
  | { ok: false; message: string };
