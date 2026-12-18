/**
 * Service layer area Admin — SATU-SATUNYA tempat yang tahu sumber data.
 *
 * Semua data diambil dari backend NUSAWIS (/api/v1). Endpoint area ini belum dibuat di
 * backend, jadi halaman menampilkan error state sampai backend menyediakannya.
 * Sesuaikan path di *_ENDPOINTS bila backend memakai path berbeda.
 */
import { cache } from "react";
import type {
  AdminProfile,
  AdminSummary,
  AdminSummaryQuery,
  BulkStatusUpdateInput,
  BulkStatusUpdateResult,
  DestinationFilterOptions,
  DestinationListItem,
  DestinationListQuery,
  DestinationListResult,
  DestinationStatus,
  DestinationDetail,
  DestinationFormInput,
  DestinationFormOptions,
  DestinationPhoto,
  DuplicateCandidate,
  CategoryUpdateInput,
  CrowdThresholdsInput,
  DistrictUpdateInput,
  FacilityInput,
  MasterData,
  ReferenceOption,
  AccountDetail,
  AccountListItem,
  AccountListQuery,
  AccountListResult,
  AssignableDestination,
  AssignmentOverview,
  BusinessCounts,
  BusinessDecisionInput,
  BusinessDestinationOption,
  BusinessSubmissionDetail,
  BusinessSubmissionItem,
  BusinessSubmissionListItem,
  BusinessSubmissionListResult,
  BusinessSubmissionQuery,
  BusinessSubmissionStatus,
  AuditActorSuggestion,
  AuditFieldChange,
  AuditLogDetail,
  AuditLogListItem,
  AuditLogListResult,
  AuditLogQuery,
  AuditSnapshotField,
  AuditTarget,
  DestinationRankingItem,
  DestinationRankingResult,
  StatisticsOverview,
  StatisticsPeriod,
  StatisticsQuery,
  StatisticsReport,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";
import { ACCOUNT_PAGE_SIZE, buildAccountSearch, deactivateGuard, roleChangeGuard } from "@/lib/admin-accounts";
import { DESTINATION_PAGE_SIZE, buildDestinationSearch, matchesStatusFilter } from "@/lib/admin-destinations";
import { BUSINESS_PAGE_SIZE, buildBusinessSearch, matchesBusinessStatus } from "@/lib/admin-business-verification";
import { STATISTICS_PAGE_SIZE, buildStatisticsSearch, lastDays, previousPeriodOf } from "@/lib/admin-statistics";
import {
  AUDIT_PAGE_SIZE,
  DEFAULT_AUDIT_RANGE,
  buildAuditSearch,
  resolveAuditRange,
} from "@/lib/admin-audit-log";

export const ADMIN_ENDPOINTS = {
  profile: "/admin/me",
  summary: (periodId?: string) =>
    `/admin/summary${periodId ? `?period=${encodeURIComponent(periodId)}` : ""}`,
  /** Query mengikuti format URL halaman (q, kategori, kecamatan, status, halaman); sesuaikan bila backend berbeda */
  destinations: (query: DestinationListQuery) => `/admin/destinations${buildDestinationSearch({ query })}`,
  destination: (id: string) => `/admin/destinations/${encodeURIComponent(id)}`,
  destinationFilters: "/admin/destinations/filters",
  destinationStatus: "/admin/destinations/status",
  destinationFormOptions: "/admin/destinations/form-options",
  destinationDetail: (id: string) => `/admin/destinations/${encodeURIComponent(id)}/detail`,
  /** POST = buat baru */
  destinationCreate: "/admin/destinations",
  /** PUT = perbarui */
  destinationUpdate: (id: string) => `/admin/destinations/${encodeURIComponent(id)}`,
  destinationDuplicates: (name: string, address: string, excludeId?: string) =>
    `/admin/destinations/duplicates?${new URLSearchParams({ name, address, ...(excludeId ? { exclude: excludeId } : {}) })}`,
  /** GET = seluruh data dasar beserta jumlah pemakaian */
  masterData: "/admin/master-data",
  /** PATCH */
  masterCategory: (id: string) => `/admin/master-data/categories/${encodeURIComponent(id)}`,
  /** PATCH */
  masterDistrict: (id: string) => `/admin/master-data/districts/${encodeURIComponent(id)}`,
  /** POST = tambah */
  masterFacilities: "/admin/master-data/facilities",
  /** PATCH = ubah · DELETE = hapus */
  masterFacility: (id: string) => `/admin/master-data/facilities/${encodeURIComponent(id)}`,
  /** PUT */
  masterThresholds: "/admin/master-data/crowd-thresholds",
  /** Query mengikuti format URL halaman (q, peran, status, halaman) */
  accounts: (query: AccountListQuery) => `/admin/accounts${buildAccountSearch({ query })}`,
  account: (id: string) => `/admin/accounts/${encodeURIComponent(id)}`,
  /** PATCH { role } */
  accountRole: (id: string) => `/admin/accounts/${encodeURIComponent(id)}/role`,
  /** PATCH { isActive } */
  accountStatus: (id: string) => `/admin/accounts/${encodeURIComponent(id)}/status`,
  /** PUT { destinationIds } */
  accountAssignments: (id: string) => `/admin/accounts/${encodeURIComponent(id)}/assignments`,
  assignmentOverview: "/admin/assignments",
  assignableDestinations: "/admin/assignments/destinations",
  /** Query mengikuti format URL halaman (q, destinasi, status, pemilik, halaman) */
  businessSubmissions: (query: BusinessSubmissionQuery) => `/admin/business-submissions${buildBusinessSearch({ query })}`,
  businessSubmission: (id: string) => `/admin/business-submissions/${encodeURIComponent(id)}`,
  /** Destinasi yang memiliki pengajuan (dropdown "Destinasi terkait") */
  businessDestinations: "/admin/business-submissions/destinations",
  /** POST { decision: "APPROVED", checklist } | { decision: "REJECTED", reason } */
  businessDecision: (id: string) => `/admin/business-submissions/${encodeURIComponent(id)}/decision`,
  /**
   * Riwayat Perubahan — HANYA GET. Catatan dibuat otomatis oleh backend saat data
   * berubah; tidak ada endpoint ubah/hapus. Query mengikuti format URL halaman
   * (rentang, dari, sampai, entitas, aksi, pelaku, target, halaman).
   */
  auditLogs: (query: AuditLogQuery) => `/admin/audit-logs${buildAuditSearch({ query })}`,
  auditLog: (id: string) => `/admin/audit-logs/${encodeURIComponent(id)}`,
  /** Pelaku (ADMIN & PENGELOLA) untuk saran kolom Pelaku */
  auditActors: "/admin/audit-logs/actors",
  /** Statistik & KPI. Query mengikuti URL halaman (dari, sampai, halaman); tanpa periode = 7 hari terakhir */
  statistics: (period?: StatisticsPeriod) => `/admin/statistics${buildStatisticsSearch({ period })}`,
  statisticsRanking: (query: StatisticsQuery) => `/admin/statistics/ranking${buildStatisticsSearch({ period: query, page: query.page })}`,
  /** Data lengkap untuk ekspor CSV/PDF (peringkat tanpa paginasi) */
  statisticsReport: (period: StatisticsPeriod) => `/admin/statistics/report${buildStatisticsSearch({ period })}`,
} as const;


/** Simulasi kondisi untuk mode mock: ?simulate=empty | error | slow */
export type MockSimulation = "empty" | "error" | "slow";

/** api.ts melempar error saat diimpor jika env belum ada, jadi diimpor secara lazy. */
async function apiFetch<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const { fetcher } = await import("@/services/api");
  // Path di *_ENDPOINTS relatif terhadap prefix API backend.
  return fetcher<T>(`/api/v1${endpoint}`, { cache: "no-store", ...init });
}

export const getAdminProfile = cache(async (): Promise<AdminProfile> => {
  return apiFetch<AdminProfile>(ADMIN_ENDPOINTS.profile);
});

/* ---------- Pencatatan Riwayat Perubahan (mode mock) ---------- */

/*
 * Di backend sungguhan catatan audit dibuat server saat data berubah. Pada mode mock,
 * setiap mutasi di bawah menambahkan catatan ke store audit lewat helper ini.
 * Catatan hanya DITAMBAH, tidak pernah diubah/dihapus.
 */

export async function getAdminSummary(
  query: AdminSummaryQuery = {},
  simulate?: MockSimulation
): Promise<AdminSummary> {
      return apiFetch<AdminSummary>(ADMIN_ENDPOINTS.summary(query.periodId));
  
}

/* ---------- Kelola Destinasi ---------- */

export async function getDestinations(
  query: DestinationListQuery = {},
  simulate?: MockSimulation
): Promise<DestinationListResult> {
      return apiFetch<DestinationListResult>(ADMIN_ENDPOINTS.destinations(query));
  
}

export async function getDestinationFilterOptions(): Promise<DestinationFilterOptions> {
  return apiFetch<DestinationFilterOptions>(ADMIN_ENDPOINTS.destinationFilters);
}

export async function getDestinationById(id: string): Promise<DestinationListItem | null> {
      try {
      return await apiFetch<DestinationListItem>(ADMIN_ENDPOINTS.destination(id));
    } catch {
      return null;
    }
  
}

/** Ubah status satu atau beberapa destinasi. Dipanggil dari Server Action. */
export async function updateDestinationStatuses(input: BulkStatusUpdateInput): Promise<BulkStatusUpdateResult> {
      return apiFetch<BulkStatusUpdateResult>(ADMIN_ENDPOINTS.destinationStatus, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  
}

/* ---------- Form Destinasi ---------- */

/**
 * Opsi Form Destinasi. Fasilitas nonaktif tidak ditawarkan, KECUALI yang sudah
 * dipakai destinasi yang sedang diubah (`editId`) agar datanya tidak hilang.
 */
export async function getDestinationFormOptions(
  simulate?: MockSimulation,
  editId?: string
): Promise<DestinationFormOptions> {
      const query = editId ? `?${new URLSearchParams({ destination: editId })}` : "";
    return apiFetch<DestinationFormOptions>(`${ADMIN_ENDPOINTS.destinationFormOptions}${query}`);
  
}

/** Detail lengkap untuk mode ubah; null bila id tidak ditemukan. */
export async function getDestinationDetail(id: string): Promise<DestinationDetail | null> {
      try {
      return await apiFetch<DestinationDetail>(ADMIN_ENDPOINTS.destinationDetail(id));
    } catch {
      return null;
    }
  
}

/** Destinasi lain dengan nama atau alamat yang sama (abaikan huruf besar/aksen/spasi ganda). */
export async function findDuplicateDestinations(input: {
  name: string;
  address: string;
  excludeId?: string;
}): Promise<DuplicateCandidate[]> {
      return apiFetch<DuplicateCandidate[]>(ADMIN_ENDPOINTS.destinationDuplicates(input.name, input.address, input.excludeId));
  
}

/**
 * Buat (tanpa id) atau perbarui destinasi. Input dianggap SUDAH divalidasi.
 * Melempar error bila id tidak ditemukan (pesan diawali "NOT_FOUND").
 *
 * Catatan foto: mode mock hanya menyimpan metadata. Saat backend siap, unggah
 * berkas baru lewat endpoint unggah terpisah (atau naikkan serverActions.bodySizeLimit)
 * lalu kirim id hasil unggahan di payload ini.
 */
export async function saveDestination(
  input: DestinationFormInput,
  id?: string
): Promise<{ id: string; mode: "created" | "updated" }> {
      const saved = await apiFetch<{ id: string }>(id ? ADMIN_ENDPOINTS.destinationUpdate(id) : ADMIN_ENDPOINTS.destinationCreate, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(input),
    });
    return { id: saved.id, mode: id ? "updated" : "created" };
  
}

/* ---------- Kelola Kategori & Data Dasar ---------- */

/** Seluruh data dasar beserta jumlah pemakaiannya (dihitung dari store destinasi). */
export async function getMasterData(simulate?: MockSimulation): Promise<MasterData> {
  return apiFetch<MasterData>(ADMIN_ENDPOINTS.masterData);
}

/*
 * Mutasi data dasar. Input dianggap SUDAH divalidasi oleh Server Action.
 * Kegagalan dilempar sebagai Error dengan awalan kode: "NOT_FOUND:" atau "IN_USE:".
 */

const sendJson = (endpoint: string, method: string, body?: unknown) =>
  apiFetch<unknown>(endpoint, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });

export async function updateCategory(id: string, input: CategoryUpdateInput): Promise<void> {
  return void (await sendJson(ADMIN_ENDPOINTS.masterCategory(id), "PATCH", input));
}

/** Ubah nama/titik tengah kecamatan; nama baru ikut diterapkan ke destinasi di kecamatan itu. */
export async function updateDistrict(id: string, input: DistrictUpdateInput): Promise<void> {
  return void (await sendJson(ADMIN_ENDPOINTS.masterDistrict(id), "PATCH", input));
}

/** Tambah fasilitas; mengembalikan id baru (slug dari nama). */
export async function createFacility(input: FacilityInput): Promise<{ id: string }> {
  return apiFetch<{ id: string }>(ADMIN_ENDPOINTS.masterFacilities, { method: "POST", body: JSON.stringify(input) });
}

export async function updateFacility(id: string, input: FacilityInput): Promise<void> {
  return void (await sendJson(ADMIN_ENDPOINTS.masterFacility(id), "PATCH", input));
}

/** Hapus fasilitas yang tidak dipakai destinasi mana pun. */
export async function deleteFacility(id: string): Promise<void> {
  return void (await sendJson(ADMIN_ENDPOINTS.masterFacility(id), "DELETE"));
}

export async function updateCrowdThresholds(input: CrowdThresholdsInput): Promise<void> {
  return void (await sendJson(ADMIN_ENDPOINTS.masterThresholds, "PUT", input));
}

/* ---------- Kelola Akun & Peran ---------- */

export async function getAccounts(query: AccountListQuery = {}, simulate?: MockSimulation): Promise<AccountListResult> {
  return apiFetch<AccountListResult>(ADMIN_ENDPOINTS.accounts(query));
}

/** Detail akun untuk panel "Lihat akun"; null bila tidak ditemukan. */
export async function getAccountDetail(id: string): Promise<AccountDetail | null> {
      try {
      return await apiFetch<AccountDetail>(ADMIN_ENDPOINTS.account(id));
    } catch {
      return null;
    }
  
}

/** Relasi pengelola → destinasi, termasuk destinasi yang dikelola beberapa pengelola. */
export async function getAssignmentOverview(simulate?: MockSimulation): Promise<AssignmentOverview> {
  return apiFetch<AssignmentOverview>(ADMIN_ENDPOINTS.assignmentOverview);
}

/** Semua destinasi untuk pemilih "Tugaskan Destinasi" beserta pengelolanya. */
export async function getAssignableDestinations(): Promise<AssignableDestination[]> {
  return apiFetch<AssignableDestination[]>(ADMIN_ENDPOINTS.assignableDestinations);
}

/*
 * Mutasi akun. Server Action sudah memvalidasi; service mengecek ulang aturan
 * (akun sendiri, ADMIN aktif terakhir) agar aman dari perubahan bersamaan.
 * Kegagalan dilempar dengan awalan: "NOT_FOUND:", "SELF:", "LAST_ADMIN:", "VALIDATION:".
 */

/** Ubah peran; keluar dari PENGELOLA melepas semua penugasan. Mengembalikan destinasi yang dilepas. */
export async function updateAccountRole(id: string, role: UserRole): Promise<{ removed: ReferenceOption[] }> {
      return apiFetch<{ removed: ReferenceOption[] }>(ADMIN_ENDPOINTS.accountRole(id), {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
  
}

export async function updateAccountStatus(id: string, isActive: boolean): Promise<void> {
      await apiFetch<unknown>(ADMIN_ENDPOINTS.accountStatus(id), { method: "PATCH", body: JSON.stringify({ isActive }) });
    return;
  
}

/** Ganti seluruh penugasan destinasi seorang PENGELOLA. */
export async function updateAccountAssignments(id: string, destinationIds: string[]): Promise<void> {
      await apiFetch<unknown>(ADMIN_ENDPOINTS.accountAssignments(id), {
      method: "PUT",
      body: JSON.stringify({ destinationIds }),
    });
    return;
  
}

/* ---------- Verifikasi Usaha ---------- */

/**
 * Daftar pengajuan usaha (urut aktivitas terbaru). Hitungan per status dihitung
 * setelah filter pencarian/destinasi/pemilik agar penghitung tetap informatif.
 */
export async function getBusinessSubmissions(
  query: BusinessSubmissionQuery = {},
  simulate?: MockSimulation
): Promise<BusinessSubmissionListResult> {
  return apiFetch<BusinessSubmissionListResult>(ADMIN_ENDPOINTS.businessSubmissions(query));
}

/** Destinasi yang memiliki pengajuan, urut nama, beserta jumlah pengajuannya. */
export async function getBusinessDestinationOptions(): Promise<BusinessDestinationOption[]> {
  return apiFetch<BusinessDestinationOption[]>(ADMIN_ENDPOINTS.businessDestinations);
}

/** Detail untuk panel tinjau; null bila id tidak ditemukan. */
export async function getBusinessSubmissionDetail(id: string): Promise<BusinessSubmissionDetail | null> {
      try {
      return await apiFetch<BusinessSubmissionDetail>(ADMIN_ENDPOINTS.businessSubmission(id));
    } catch {
      return null;
    }
  
}

/**
 * Setujui atau tolak pengajuan PENDING. Input dianggap SUDAH divalidasi Server Action.
 * Pengajuan yang sudah diputus bersifat hanya-baca.
 * Kegagalan dilempar dengan awalan: "NOT_FOUND:" atau "CONFLICT:".
 */
export async function decideBusinessSubmission(
  id: string,
  input: BusinessDecisionInput
): Promise<{ status: Exclude<BusinessSubmissionStatus, "PENDING">; ownerId: string }> {
      return apiFetch<{ status: Exclude<BusinessSubmissionStatus, "PENDING">; ownerId: string }>(
      ADMIN_ENDPOINTS.businessDecision(id),
      { method: "POST", body: JSON.stringify(input) }
    );
  
}

/* ---------- Riwayat Perubahan (Audit Log) — HANYA-BACA ---------- */

/**
 * Catatan aktivitas (terbaru lebih dulu) dengan filter rentang waktu, entitas,
 * aksi, pelaku (nama/surel), dan sasaran. Preset rentang dihitung dari "hari ini"
 * sumber data; hasilnya dikembalikan di `range` agar UI menampilkan tanggal nyata.
 */
export async function getAuditLogs(query: AuditLogQuery = {}, simulate?: MockSimulation): Promise<AuditLogListResult> {
  return apiFetch<AuditLogListResult>(ADMIN_ENDPOINTS.auditLogs(query));
}

/** Rincian satu catatan untuk panel "Lihat rincian/perubahan"; null bila tidak ditemukan. */
export async function getAuditLogDetail(id: string): Promise<AuditLogDetail | null> {
      try {
      return await apiFetch<AuditLogDetail>(ADMIN_ENDPOINTS.auditLog(id));
    } catch {
      return null;
    }
  
}

/** Pelaku ADMIN & PENGELOLA yang pernah tercatat (saran kolom Pelaku), urut peran lalu nama. */
export async function getAuditActorSuggestions(): Promise<AuditActorSuggestion[]> {
  return apiFetch<AuditActorSuggestion[]>(ADMIN_ENDPOINTS.auditActors);
}

/* ---------- Statistik & KPI ---------- */

/** Periode bawaan: 7 hari terakhir yang memiliki data */
const defaultStatisticsPeriod = () => lastDays(new Date().toISOString().slice(0, 10), 7);

/**
 * KPI, grafik harian, kategori, dan distribusi rating untuk satu periode.
 * Tanpa periode → 7 hari terakhir. Δ% dibanding periode sebelumnya yang sama panjang
 * (hanya bila periode itu seluruhnya tercakup data).
 */
export async function getStatistics(period?: StatisticsPeriod, simulate?: MockSimulation): Promise<StatisticsOverview> {
  return apiFetch<StatisticsOverview>(ADMIN_ENDPOINTS.statistics(period));
}

/** Peringkat destinasi per halaman (5 per halaman pada desain). */
export async function getDestinationRanking(
  query: Partial<StatisticsQuery> = {},
  simulate?: MockSimulation
): Promise<DestinationRankingResult> {
  const period = query.from && query.to ? { from: query.from, to: query.to } : defaultStatisticsPeriod();
  return apiFetch<DestinationRankingResult>(ADMIN_ENDPOINTS.statisticsRanking({ ...period, page: query.page }));
}

/** Data laporan lengkap untuk ekspor (CSV di route handler, PDF lewat cetak). */
export async function getStatisticsReport(period?: StatisticsPeriod): Promise<StatisticsReport> {
  return apiFetch<StatisticsReport>(ADMIN_ENDPOINTS.statisticsReport(period ?? defaultStatisticsPeriod()));
}
