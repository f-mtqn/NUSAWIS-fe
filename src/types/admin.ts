/**
 * Bentuk data yang dipakai komponen area Admin.
 * Respons backend (src/types/backend.ts) diubah ke bentuk ini di src/services/admin.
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

/** Periode laporan: N hari terakhir, selalu berakhir hari ini (aturan backend, maks 90 hari). */
export interface ReportingPeriod {
  /** Jumlah hari sebagai teks untuk query string, mis. "7" */
  id: string;
  days: number;
  start: string;
  end: string;
}

/* ---------- Ringkasan ---------- */

export interface DailyValue {
  date: string;
  value: number;
}

/** Jumlah destinasi terbit per kategori */
export interface CategoryCount {
  id: string;
  name: string;
  count: number;
}

export interface KeywordCount {
  keyword: string;
  count: number;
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
  categoryName: string;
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
  /** Berapa kali halaman detail destinasi dibuka (anonim) */
  pageViews: {
    total: number;
    previousTotal?: number;
  };
  searches: {
    total: number;
    previousTotal?: number;
    daily: DailyValue[];
  };
  /** Pengunjung masuk yang dicatat pengelola */
  visits: {
    total: number;
    previousTotal?: number;
    daily: DailyValue[];
  };
  publishedByCategory: CategoryCount[];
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
  slug: string;
  category: ReferenceOption;
  /** Kecamatan */
  district: ReferenceOption;
  status: DestinationStatus;
  /** Keadaan hari ini dari catatan masuk/keluar pengelola */
  crowd: DestinationCrowd;
  /** Sudah dihapus Admin (soft delete); bisa dipulihkan */
  isDeleted: boolean;
}

export interface DestinationCrowd {
  currentVisitors: number;
  capacity: number | null;
  /** null = kapasitas belum diisi */
  level: CrowdLevel | null;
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
  /** Ditolak backend atau tidak ditemukan */
  failedIds: string[];
}

/** Hasil Server Action perubahan status (dikirim ke klien) */
export type DestinationStatusActionResult =
  | ({ ok: true } & BulkStatusUpdateResult)
  | { ok: false; message: string };

/** Hasil hapus / pulihkan satu destinasi */
export type DestinationActionResult = { ok: true } | { ok: false; message: string };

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

/** Skema satu atribut kategori (lihat src/lib/category-attributes.ts). */
export type CategoryAttributeField =
  | {
      key: string;
      label: string;
      type: "select";
      required?: boolean;
      hint?: string;
      options: ReferenceOption[];
      /** Disimpan sebagai true/false; id opsinya "ya" dan "tidak" */
      boolean?: boolean;
    }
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
  districts: ReferenceOption[];
  /** id fasilitas = namanya: backend menyimpan fasilitas destinasi sebagai daftar nama */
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
  caption: string;
  isCover: boolean;
}

/** null = belum diisi di backend */
export interface DestinationDetail extends Omit<DestinationListItem, "crowd"> {
  address: string;
  updatedAt: string;
  description: string;
  location: GeoPoint | null;
  /** Rupiah per orang */
  price: { min: number | null; max: number | null };
  operatingDays: Weekday[];
  /** "HH:mm" WIB */
  hours: { open: string; close: string } | null;
  /** Jam berbeda antarhari, mis. "Senin–Jumat 08.00–17.00 · Sabtu–Minggu 07.00–18.00"; form hanya punya satu rentang */
  variedHours?: string;
  capacity: number | null;
  facilityIds: string[];
  attributes: Record<string, string | number>;
  photos: DestinationPhoto[];
}

/** Foto pada payload simpan: `id` = foto lama yang dipertahankan; tanpa `id` = berkas baru. */
export interface DestinationPhotoInput {
  id?: string;
  sizeBytes: number;
  mimeType: string;
  isCover: boolean;
}

/** Payload create/update (id destinasi dikirim terpisah). */
export interface DestinationFormInput {
  name: string;
  categoryId: string;
  /** Boleh kosong */
  description: string;
  address: string;
  districtId: string;
  /** null = belum diisi */
  location: { lat: number | null; lng: number | null };
  price: { min: number | null; max: number | null };
  /** Kosong = jam buka belum diketahui */
  operatingDays: Weekday[];
  hours: { open: string; close: string };
  capacity: number | null;
  facilityIds: string[];
  attributes: Record<string, string | number>;
  photos: DestinationPhotoInput[];
  status: DestinationStatus;
}

/** Kunci = path field, mis. "name", "price.min", "attributes.jenis-wisata", "photos" */
export type DestinationFormErrors = Partial<Record<string, string>>;

/** Destinasi dengan nama mirip menurut backend */
export type DuplicateCandidate = Pick<DestinationListItem, "id" | "name" | "status"> & { district: string };

export type SaveDestinationResult =
  | { ok: true; id: string; mode: "created" | "updated" }
  | { ok: false; reason: "validation"; errors: DestinationFormErrors }
  | { ok: false; reason: "duplicate"; candidates: DuplicateCandidate[] }
  | { ok: false; reason: "not_found" | "error"; message: string };

/* ---------- Kelola Kategori & Data Dasar ---------- */

export type MasterDataTab = "kategori" | "kecamatan" | "fasilitas" | "ambang";

/** Tingkat keramaian destinasi (persentase pengunjung terhadap kapasitas) */
export type CrowdLevel = "SEPI" | "SEDANG" | "RAMAI";

/** Kategori destinasi; namanya bisa diubah. */
export interface CategoryMaster extends ReferenceOption {
  /** Bagian alamat halaman publik; tidak ikut berubah saat nama diganti */
  slug: string;
  /** Jumlah destinasi TERBIT yang memakai kategori ini */
  usageCount: number;
  /** Label atribut Form Destinasi untuk kategori ini (hanya-baca) */
  attributeLabels: string[];
}

export interface DistrictMaster extends ReferenceOption {
  /** Jumlah destinasi TERBIT di kecamatan ini */
  usageCount: number;
}

/** Pilihan fasilitas. Mengubah/menghapusnya tidak mengubah fasilitas yang sudah tersimpan di destinasi. */
export type FacilityMaster = ReferenceOption;

/**
 * Ambang keramaian (persen). SEPI < quietBelow ≤ SEDANG ≤ busyAbove < RAMAI.
 * Hanya dua batas yang disimpan sehingga rentang tidak mungkin bercelah/tumpang tindih.
 */
export interface CrowdThresholds {
  quietBelow: number;
  busyAbove: number;
}

export interface MasterData {
  categories: CategoryMaster[];
  districts: DistrictMaster[];
  facilities: FacilityMaster[];
  thresholds: CrowdThresholds;
}

/** Kategori, kecamatan, dan fasilitas sama-sama hanya punya nama yang bisa diubah. */
export interface MasterNameInput {
  name: string;
}

export type CrowdThresholdsInput = CrowdThresholds;

/** Kunci = nama field, mis. "name", "quietBelow" */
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
  categoryName: string;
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

export interface AccountCreateInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export type AccountMutationResult =
  | { ok: true; message: string }
  | { ok: false; reason: "self" | "last_admin" | "not_found" | "validation" | "error"; message: string };

/* ---------- Verifikasi Usaha ---------- */

export type BusinessStatusFilter = "ALL" | BusinessSubmissionStatus;

/** Pemeriksaan sebelum menyetujui: panduan peninjau di layar, tidak dikirim ke backend. */
export type BusinessReviewCheckId = "pemilik" | "alamat" | "kontak" | "deskripsi";

export interface BusinessSubmissionListItem {
  id: string;
  businessName: string;
  /** Kategori usaha (dari data dasar kategori) */
  category: ReferenceOption;
  owner: ReferenceOption;
  /** null = belum ditautkan. Tautan ditetapkan peninjau saat menyetujui. */
  destination: ReferenceOption | null;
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

/** Opsi dropdown "Destinasi terkait": destinasi yang sudah ditautkan ke usaha */
export interface BusinessDestinationOption extends ReferenceOption {
  submissionCount: number;
}

export interface BusinessSubmissionDecision {
  status: Exclude<BusinessSubmissionStatus, "PENDING">;
  decidedAt: string;
  /** null bila akun peninjau sudah tidak ada */
  decidedBy: Pick<AdminProfile, "id" | "name"> | null;
  /** Wajib untuk REJECTED; dikirim kepada pemilik */
  reason?: string;
}

export interface BusinessSubmissionDetail extends BusinessSubmissionListItem {
  description: string;
  address: string;
  phone: string;
  owner: ReferenceOption & { email: string };
  decision?: BusinessSubmissionDecision;
}

export type BusinessDecisionInput =
  /** `destinationId` opsional: tautkan usaha ke destinasi sekaligus saat menyetujui */
  | { decision: "APPROVED"; destinationId?: string }
  | { decision: "REJECTED"; reason: string };

export type BusinessDecisionResult =
  | { ok: true; message: string; status: Exclude<BusinessSubmissionStatus, "PENDING"> }
  | { ok: false; reason: "validation"; message: string; field?: "reason" | "destination" }
  /** conflict = pengajuan sudah diputus sebelumnya (hanya-baca) */
  | { ok: false; reason: "not_found" | "conflict" | "error"; message: string };

/* ---------- Riwayat Perubahan (Audit Log) ---------- */

/** Jenis entitas yang dicatat. Catatan audit bersifat HANYA-BACA: tidak ada kontrak ubah/hapus. */
export type AuditEntityType = "DESTINATION" | "ACCOUNT" | "BUSINESS" | "MASTER_DATA";

/** Kelompok aksi: Tambah / Ubah / Hapus / Verifikasi / Penugasan */
export type AuditActionType = "CREATE" | "UPDATE" | "DELETE" | "VERIFY" | "ASSIGN";

/** Preset rentang waktu; "custom" memakai tanggal dari/sampai. */
export type AuditRangePreset = "today" | "7d" | "30d" | "month" | "all" | "custom";

/** Pelaku; surel & peran dari data akun terkini, kosong bila akunnya sudah tidak ada. */
export interface AuditActor {
  id: string;
  name: string;
  email?: string;
  role?: UserRole;
}

export interface AuditTarget {
  type: AuditEntityType;
  id: string;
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

export interface AuditLogListResult extends Paginated<AuditLogDetail> {
  /** Catatan terlalu banyak untuk disaring seluruhnya: hanya yang terbaru yang diperiksa */
  truncated?: boolean;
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
export type AuditActorSuggestion = Required<AuditActor>;

/* ---------- Statistik & KPI ---------- */

/** Periode laporan, "YYYY-MM-DD" WIB, inklusif */
export interface StatisticsPeriod {
  from: string;
  to: string;
}

export interface StatisticsKpis {
  /** Jumlah masuk (bukan pengunjung di dalam) */
  visits: { total: number; previousTotal?: number };
  /** Berapa kali halaman detail destinasi dibuka */
  pageViews: { total: number; previousTotal?: number };
  /** Permintaan pencarian yang dikirim */
  searches: { total: number; previousTotal?: number };
  /** Rata-rata & jumlah SELURUH ulasan; `newInPeriod` = ulasan yang dibuat pada periode */
  rating: { average: number | null; reviewCount: number; newInPeriod: number };
}

export interface StatisticsOverview {
  period: StatisticsPeriod;
  /** Panjang periode; selalu berakhir hari ini */
  days: number;
  /** Periode sebelumnya dengan panjang sama; kosong bila di luar jangkauan data 90 hari */
  previousPeriod?: StatisticsPeriod;
  updatedAt: string;
  kpis: StatisticsKpis;
  visitsDaily: DailyValue[];
  searchesDaily: DailyValue[];
  categories: CategoryCount[];
  topKeywords: KeywordCount[];
}

export interface DestinationRankingItem {
  rank: number;
  destination: ReferenceOption;
  category: ReferenceOption;
  /** Berapa kali halaman detailnya dibuka pada periode */
  pageViews: number;
  /** Seluruh ulasan, tidak dibatasi periode */
  rating: { average: number | null; reviewCount: number };
}

/** Backend hanya mengirim 10 destinasi teratas. */
export type DestinationRankingResult = Paginated<DestinationRankingItem>;

/** Seluruh data laporan untuk ekspor CSV/PDF (peringkat tanpa paginasi) */
export interface StatisticsReport {
  overview: StatisticsOverview;
  ranking: DestinationRankingItem[];
}

export type StatisticsExportFormat = "csv" | "pdf";
