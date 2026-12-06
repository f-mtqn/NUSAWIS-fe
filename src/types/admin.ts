/**
 * Kontrak data area Admin.
 * Bentuk ini dipakai bersama oleh mock (src/mocks/admin) dan nanti oleh respons API,
 * sehingga komponen UI tidak perlu berubah saat backend sudah siap.
 * Semua tanggal berupa string ISO 8601.
 */
import type { UserRole } from "./auth";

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

/* ---------- Form Destinasi ---------- */

export type Weekday = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GeoBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

/** Kecamatan beserta titik tengahnya (untuk pemilih titik peta) */
export interface DistrictOption extends ReferenceOption {
  center: GeoPoint;
}

/** Skema satu atribut kategori; UI merender field sesuai skema dari backend. */
export type CategoryAttributeField =
  | { key: string; label: string; type: "select"; required?: boolean; hint?: string; options: ReferenceOption[] }
  | {
      key: string;
      label: string;
      type: "text" | "textarea";
      required?: boolean;
      hint?: string;
      placeholder?: string;
      maxLength?: number;
    }
  | { key: string; label: string; type: "number"; required?: boolean; hint?: string; unit?: string; min?: number };

export interface PhotoRules {
  maxFiles: number;
  /** Ukuran maksimal per foto (byte) */
  maxBytes: number;
  /** MIME type yang diterima */
  acceptedTypes: string[];
}

export interface DestinationFormOptions {
  categories: ReferenceOption[];
  districts: DistrictOption[];
  facilities: ReferenceOption[];
  weekdays: { id: Weekday; name: string; short: string }[];
  /** Skema atribut per id kategori */
  categoryAttributes: Record<string, CategoryAttributeField[]>;
  /** Batas wilayah Kabupaten (untuk peta & validasi) */
  regionBounds: GeoBounds;
  photoRules: PhotoRules;
}

export interface DestinationPhoto {
  id: string;
  url: string;
  fileName: string;
  sizeBytes: number;
  isCover: boolean;
}

export interface DestinationDetail extends DestinationListItem {
  description: string;
  location: GeoPoint;
  /** Rupiah per orang */
  price: { min: number; max: number };
  operatingDays: Weekday[];
  /** "HH:mm" WIB */
  hours: { open: string; close: string };
  capacity: number;
  facilityIds: string[];
  attributes: Record<string, string | number>;
  photos: DestinationPhoto[];
}

/** Foto pada payload simpan: `id` = foto lama yang dipertahankan; tanpa `id` = berkas baru. */
export interface DestinationPhotoInput {
  id?: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  isCover: boolean;
}

/** Payload create/update (id destinasi dikirim terpisah). */
export interface DestinationFormInput {
  name: string;
  categoryId: string;
  description: string;
  address: string;
  districtId: string;
  location: GeoPoint;
  price: { min: number; max: number };
  operatingDays: Weekday[];
  hours: { open: string; close: string };
  capacity: number;
  facilityIds: string[];
  attributes: Record<string, string | number>;
  photos: DestinationPhotoInput[];
  status: DestinationStatus;
}

/** Kunci = path field, mis. "name", "price.min", "attributes.jenis-wisata", "photos" */
export type DestinationFormErrors = Partial<Record<string, string>>;

export interface DuplicateCandidate {
  id: string;
  name: string;
  address: string;
  district: string;
  status: DestinationStatus;
}

export type SaveDestinationResult =
  | { ok: true; id: string; mode: "created" | "updated" }
  | { ok: false; reason: "validation"; errors: DestinationFormErrors }
  | { ok: false; reason: "duplicate"; candidates: DuplicateCandidate[] }
  | { ok: false; reason: "not_found" | "error"; message: string };

/* ---------- Kelola Kategori & Data Dasar ---------- */

export type MasterDataTab = "kategori" | "kecamatan" | "fasilitas" | "ambang";

/** Tingkat keramaian destinasi (persentase pengunjung terhadap kapasitas) */
export type CrowdLevel = "SEPI" | "SEDANG" | "RAMAI";

type MasterAudit = { updatedAt: string; updatedBy: Pick<AdminProfile, "id" | "name"> };

/** Kategori destinasi. Jumlahnya tetap (tidak bisa ditambah/dihapus); hanya deskripsi yang bisa diubah. */
export interface CategoryMaster extends ReferenceOption, MasterAudit {
  description: string;
  /** Jumlah destinasi yang memakai kategori ini */
  usageCount: number;
  /** Label atribut Form Destinasi untuk kategori ini (hanya-baca) */
  attributeLabels: string[];
}

export interface DistrictMaster extends ReferenceOption, MasterAudit {
  /** Kode wilayah (hanya-baca) */
  code: string;
  /** Titik tengah kecamatan, dipakai peta Form Destinasi */
  center: GeoPoint;
  usageCount: number;
}

export interface FacilityMaster extends ReferenceOption, MasterAudit {
  /** Nonaktif = tidak bisa dipilih untuk destinasi; destinasi yang sudah memakainya tetap menyimpannya */
  active: boolean;
  usageCount: number;
}

/**
 * Ambang keramaian (persen). SEPI < quietBelow ≤ SEDANG ≤ busyAbove < RAMAI.
 * Hanya dua batas yang disimpan sehingga rentang tidak mungkin bercelah/tumpang tindih.
 */
export interface CrowdThresholds extends MasterAudit {
  quietBelow: number;
  busyAbove: number;
}

export interface MasterData {
  categories: CategoryMaster[];
  districts: DistrictMaster[];
  facilities: FacilityMaster[];
  thresholds: CrowdThresholds;
  /** Seluruh destinasi dalam cakupan (untuk kalimat info kategori) */
  totalDestinations: number;
  /** Batas wilayah Kabupaten, untuk validasi & peta titik tengah kecamatan */
  regionBounds: GeoBounds;
}

export interface CategoryUpdateInput {
  description: string;
}

export interface DistrictUpdateInput {
  name: string;
  center: GeoPoint;
}

export interface FacilityInput {
  name: string;
  active: boolean;
}

export interface CrowdThresholdsInput {
  quietBelow: number;
  busyAbove: number;
}

/** Kunci = nama field, mis. "description", "center.lat", "quietBelow" */
export type MasterDataFieldErrors = Partial<Record<string, string>>;

export type MasterDataMutationResult =
  | { ok: true; message: string }
  | { ok: false; reason: "validation"; errors: MasterDataFieldErrors }
  | { ok: false; reason: "not_found" | "in_use" | "error"; message: string };

/* ---------- Kelola Akun & Peran ---------- */

export type AccountStatusFilter = "ACTIVE" | "INACTIVE";

/**
 * Jumlah pengajuan usaha per status, dihitung dari data Verifikasi Usaha.
 * "Pelaku Usaha" = USER dengan approved ≥ 1 (bukan peran).
 */
export interface BusinessCounts {
  approved: number;
  pending: number;
  rejected: number;
}

export interface AccountListItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  /** Destinasi yang ditugaskan (hanya bermakna untuk PENGELOLA) */
  assignments: ReferenceOption[];
  businesses: BusinessCounts;
  /** Akun admin yang sedang login (tidak boleh mengubah peran/status sendiri) */
  isCurrentUser: boolean;
  createdAt: string;
  lastActiveAt?: string;
}

export interface AccountListQuery {
  search?: string;
  role?: UserRole;
  status?: AccountStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface AccountListResult {
  items: AccountListItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  /** Seluruh akun tanpa filter */
  scopeTotal: number;
  /** ADMIN aktif tersisa (aturan: minimal satu) */
  activeAdminCount: number;
}

export interface AccountBusiness {
  id: string;
  name: string;
  destinationName: string;
  status: BusinessSubmissionStatus;
  submittedAt: string;
}

export interface AccountDetail extends AccountListItem {
  businessList: AccountBusiness[];
}

export interface AssignmentRelation {
  manager: ReferenceOption & { isActive: boolean };
  destinations: ReferenceOption[];
}

export interface AssignmentOverview {
  relations: AssignmentRelation[];
  /** Destinasi yang dikelola lebih dari satu pengelola */
  shared: { destination: ReferenceOption; managers: string[] }[];
}

/** Opsi pemilih "Tugaskan Destinasi" */
export interface AssignableDestination extends ReferenceOption {
  district: string;
  status: DestinationStatus;
  /** Nama pengelola lain yang sudah ditugaskan */
  managers: { id: string; name: string }[];
}

export type AccountMutationResult =
  | { ok: true; message: string }
  | { ok: false; reason: "self" | "last_admin" | "not_found" | "validation" | "error"; message: string };

/* ---------- Verifikasi Usaha ---------- */

export type BusinessStatusFilter = "ALL" | BusinessSubmissionStatus;

/** Pemeriksaan wajib sebelum menyetujui (id stabil, dikirim ke server saat menyetujui) */
export type BusinessReviewCheckId = "identitas" | "alamat" | "foto" | "relasi";

export interface BusinessSubmissionListItem {
  id: string;
  businessName: string;
  /** Kategori usaha (dari data dasar kategori) */
  category: ReferenceOption;
  owner: ReferenceOption;
  destination: ReferenceOption;
  submittedAt: string;
  status: BusinessSubmissionStatus;
  /** Waktu diputus; kosong selama PENDING */
  decidedAt?: string;
}

export interface BusinessSubmissionQuery {
  /** Nama usaha atau nama pemilik */
  search?: string;
  destinationId?: string;
  /** Dari tautan "Buka di Verifikasi Usaha" (Kelola Akun & Peran) */
  ownerId?: string;
  status?: BusinessStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface BusinessSubmissionListResult extends Paginated<BusinessSubmissionListItem> {
  /** Jumlah per status setelah filter pencarian/destinasi/pemilik, sebelum filter status */
  statusCounts: Record<BusinessSubmissionStatus, number> & { ALL: number };
  /** Seluruh pengajuan dalam cakupan, tanpa filter */
  scopeTotal: number;
  /** Pemilik yang sedang disaring (?pemilik=), untuk label chip filter */
  owner?: ReferenceOption;
}

/** Opsi dropdown "Destinasi terkait": destinasi yang memiliki pengajuan */
export interface BusinessDestinationOption extends ReferenceOption {
  submissionCount: number;
}

export interface BusinessSubmissionPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface BusinessSubmissionDecision {
  status: Exclude<BusinessSubmissionStatus, "PENDING">;
  decidedAt: string;
  decidedBy: Pick<AdminProfile, "id" | "name">;
  /** Wajib untuk REJECTED; dikirim kepada pemilik */
  reason?: string;
}

export interface BusinessSubmissionDetail extends BusinessSubmissionListItem {
  description: string;
  address: string;
  phone: string;
  photos: BusinessSubmissionPhoto[];
  owner: ReferenceOption & {
    email: string;
    isActive: boolean;
    joinedAt: string;
    /** Nomor identitas tersamar, mis. "3302 •••• •••• 0012" */
    identityNumber: string;
    /** Usaha APPROVED milik pemilik ini (termasuk pengajuan ini bila sudah disetujui) */
    approvedCount: number;
  };
  destination: ReferenceOption & {
    address: string;
    district: string;
    status: DestinationStatus;
  };
  decision?: BusinessSubmissionDecision;
}

export type BusinessDecisionInput =
  | { decision: "APPROVED"; checklist: BusinessReviewCheckId[] }
  | { decision: "REJECTED"; reason: string };

export type BusinessDecisionResult =
  | { ok: true; message: string; status: Exclude<BusinessSubmissionStatus, "PENDING"> }
  | { ok: false; reason: "validation"; message: string; field?: "reason" | "checklist" }
  /** conflict = pengajuan sudah diputus sebelumnya (hanya-baca) */
  | { ok: false; reason: "not_found" | "conflict" | "error"; message: string };

/* ---------- Riwayat Perubahan (Audit Log) ---------- */

/** Jenis entitas yang dicatat. Catatan audit bersifat HANYA-BACA: tidak ada kontrak ubah/hapus. */
export type AuditEntityType = "DESTINATION" | "ACCOUNT" | "BUSINESS" | "MASTER_DATA";

/** Kelompok aksi: Tambah / Ubah / Verifikasi / Penugasan */
export type AuditActionType = "CREATE" | "UPDATE" | "VERIFY" | "ASSIGN";

/** Preset rentang waktu; "custom" memakai tanggal dari/sampai. */
export type AuditRangePreset = "today" | "7d" | "30d" | "month" | "all" | "custom";

/** Pelaku saat aksi terjadi (snapshot, bukan data akun terkini). */
export interface AuditActor {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuditTarget {
  type: AuditEntityType;
  id: string;
  /** Nama saat aksi terjadi */
  name: string;
  /** Khusus data dasar: "Kategori" | "Kecamatan" | "Fasilitas" | "Ambang keramaian" */
  subtype?: string;
}

export type AuditValue = string | number | boolean | string[] | null;

/** Petunjuk tampilan nilai; nilai tetap mentah agar backend tidak perlu memformat. */
export type AuditValueFormat =
  | "text"
  | "longtext"
  | "list"
  | "number"
  | "currency"
  | "percent"
  | "boolean"
  | "destinationStatus"
  | "businessStatus"
  | "role";

export interface AuditFieldChange {
  field: string;
  label: string;
  before: AuditValue;
  after: AuditValue;
  format?: AuditValueFormat;
}

export interface AuditSnapshotField {
  field: string;
  label: string;
  value: AuditValue;
  format?: AuditValueFormat;
}

/** Asal aksi */
export type AuditSource = "ADMIN_PANEL" | "PENGELOLA_PANEL" | "PUBLIC_SITE";

export interface AuditLogListItem {
  id: string;
  /** ISO 8601 (WIB) */
  occurredAt: string;
  target: AuditTarget;
  action: AuditActionType;
  /** Ringkasan aksi, mis. "Ubah status & kapasitas" */
  summary: string;
  actor: AuditActor;
  /** snapshot → "Lihat rincian"; diff → "Lihat perubahan" */
  detailKind: "snapshot" | "diff";
  /** Jumlah field yang berubah (diff) atau dicatat (snapshot) */
  fieldCount: number;
}

interface AuditLogDetailBase extends AuditLogListItem {
  source: AuditSource;
  /** Keterangan tambahan, mis. alasan penolakan */
  note?: string;
}

export type AuditLogDetail =
  | (AuditLogDetailBase & { detailKind: "snapshot"; fields: AuditSnapshotField[] })
  | (AuditLogDetailBase & { detailKind: "diff"; changes: AuditFieldChange[] });

export interface AuditDateRange {
  preset: AuditRangePreset;
  /** "YYYY-MM-DD" WIB, inklusif; kosong untuk "all" */
  from?: string;
  to?: string;
}

export interface AuditLogQuery {
  range?: AuditDateRange;
  entity?: AuditEntityType | "ALL";
  action?: AuditActionType | "ALL";
  /** Nama atau surel pelaku */
  actor?: string;
  /** id entitas sasaran (tautan dari modul lain) */
  targetId?: string;
  page?: number;
  pageSize?: number;
}

export interface AuditLogListResult extends Paginated<AuditLogListItem> {
  /** Rentang yang benar-benar dipakai (preset sudah diubah ke tanggal) */
  range: Required<Pick<AuditDateRange, "preset">> & { from: string; to: string };
  /** "Hari ini" menurut sumber data, "YYYY-MM-DD" WIB; dasar perhitungan preset */
  today: string;
  /** Seluruh catatan tanpa filter (membedakan "belum ada catatan" dan "tidak cocok") */
  scopeTotal: number;
  /** Nama sasaran untuk chip filter ?target= */
  target?: AuditTarget;
}

/** Saran untuk kolom Pelaku */
export type AuditActorSuggestion = AuditActor;

/* ---------- Statistik & KPI ---------- */

/** Periode laporan, "YYYY-MM-DD" WIB, inklusif */
export interface StatisticsPeriod {
  from: string;
  to: string;
}

export interface StatisticsKpis {
  /** Jumlah masuk (bukan pengunjung di dalam) */
  visits: { total: number; previousTotal?: number };
  /** Akun unik yang beraktivitas; tidak bisa dijumlahkan antarhari */
  activeUsers: { total: number; previousTotal?: number };
  /** Permintaan pencarian yang dikirim */
  searches: { total: number; previousTotal?: number };
  /** Rata-rata ulasan yang dibuat pada periode; null bila tidak ada ulasan */
  rating: { average: number | null; reviewCount: number; previousAverage?: number | null };
}

export type RatingStars = 1 | 2 | 3 | 4 | 5;

export interface RatingBucket {
  stars: RatingStars;
  count: number;
}

export interface StatisticsOverview {
  period: StatisticsPeriod;
  /** Periode sebelumnya dengan panjang sama (pembanding Δ%) */
  previousPeriod: StatisticsPeriod;
  /** Rentang tanggal yang memiliki data (batas input tanggal) */
  availableRange: StatisticsPeriod;
  /** Periode bawaan (7 hari terakhir yang memiliki data); tidak ditulis ke URL */
  defaultPeriod: StatisticsPeriod;
  updatedAt: string;
  kpis: StatisticsKpis;
  visitsDaily: DailyValue[];
  searchesDaily: DailyValue[];
  /** Kunjungan per kategori (urut terbanyak) */
  categories: CategoryVisits[];
  /** 5 → 1 bintang */
  ratings: RatingBucket[];
}

export interface DestinationRankingItem {
  rank: number;
  destination: ReferenceOption;
  category: ReferenceOption;
  visits: number;
  searches: number;
  rating: { average: number | null; reviewCount: number };
}

export interface DestinationRankingResult extends Paginated<DestinationRankingItem> {
  period: StatisticsPeriod;
}

export interface StatisticsQuery extends StatisticsPeriod {
  page?: number;
  pageSize?: number;
}

/** Seluruh data laporan untuk ekspor CSV/PDF (peringkat lengkap, tanpa paginasi) */
export interface StatisticsReport {
  overview: StatisticsOverview;
  ranking: DestinationRankingItem[];
}

export type StatisticsExportFormat = "csv" | "pdf";
