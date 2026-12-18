/**
 * Service layer area Pengelola — SATU-SATUNYA tempat yang tahu sumber data.
 *
 * Semua data diambil dari backend NUSAWIS (/api/v1). Endpoint area ini belum dibuat di
 * backend, jadi halaman menampilkan error state sampai backend menyediakannya.
 * Sesuaikan path di *_ENDPOINTS bila backend memakai path berbeda.
 */
import { cache } from "react";
import type { BusinessStatusFilter, StatisticsPeriod } from "@/types/admin";
import type {
  AssignedDestination,
  BusinessSubmissionDetail,
  BusinessSubmissionListResult,
  BusinessSubmissionQuery,
  CrowdRule,
  DestinationInfo,
  DestinationInfoInput,
  ManagedDestination,
  PengelolaProfile,
  PengelolaStatistics,
  RingkasanData,
  VisitorEntryInput,
  VisitorEntryResult,
  VisitorLogEntry,
  VisitorLogResult,
} from "@/types/pengelola";
import { crowdSnapshot, validateVisitorCount } from "@/lib/pengelola";
import { PENGELOLA_STATISTICS_RANGE, validatePeriod } from "@/lib/pengelola-statistics";


/** Simulasi kondisi untuk mode mock: ?simulate=loading|empty|error */
export type PengelolaServiceSimulation = "empty" | "error" | "slow";

/** api.ts melempar error saat diimpor jika env belum ada, jadi diimpor secara lazy. */
async function apiFetch<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const { fetcher } = await import("@/services/api");
  // Path di *_ENDPOINTS relatif terhadap prefix API backend.
  return fetcher<T>(`/api/v1${endpoint}`, { cache: "no-store", ...init });
}

export const PENGELOLA_ENDPOINTS = {
  profile: "/pengelola/me",
  crowdThresholds: "/pengelola/crowd-thresholds",
  destinations: "/pengelola/destinations",
  destination: (id: string) => `/pengelola/destinations/${encodeURIComponent(id)}`,
  summary: (id: string) => `/pengelola/destinations/${encodeURIComponent(id)}/summary`,
  visitors: (id: string, page: number, pageSize: number) =>
    `/pengelola/destinations/${encodeURIComponent(id)}/visitors?${new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    })}`,
  visitorEntry: (id: string) => `/pengelola/destinations/${encodeURIComponent(id)}/visitors`,
  info: (id: string) => `/pengelola/destinations/${encodeURIComponent(id)}/info`,
  businessSubmissions: (query: BusinessSubmissionQuery) =>
    `/pengelola/destinations/${encodeURIComponent(query.destinationId)}/business-submissions?${new URLSearchParams({
      status: query.status.toLowerCase(),
      page: String(query.page ?? 1),
    })}`,
  businessSubmission: (id: string) => `/pengelola/business-submissions/${encodeURIComponent(id)}`,
  statistics: (id: string, period: StatisticsPeriod) =>
    `/pengelola/destinations/${encodeURIComponent(id)}/statistics?${new URLSearchParams({
      from: period.from,
      to: period.to,
    })}`,
} as const;

/* ---------- Akun & destinasi ---------- */

export const getPengelolaProfile = cache(async (): Promise<PengelolaProfile> => {
  return apiFetch<PengelolaProfile>(PENGELOLA_ENDPOINTS.profile);
});

export async function getAssignedDestinations(): Promise<AssignedDestination[]> {
  return apiFetch<AssignedDestination[]>(PENGELOLA_ENDPOINTS.destinations);
}

/** Api publik service: destinasi terpilih (atau bawaan) + seluruh penugasan. */
export async function getManagedDestination(id?: string): Promise<ManagedDestination | null> {
      if (!id) return null;
    try {
      return await apiFetch<ManagedDestination>(PENGELOLA_ENDPOINTS.destination(id));
    } catch {
      return null;
    }
  
}

export interface PengelolaContext {
  destinations: AssignedDestination[];
  destination: ManagedDestination | null;
  /** id yang diminta tidak termasuk penugasan → memakai destinasi bawaan */
  requestedMissing?: boolean;
}

export async function getPengelolaContext(requestedId?: string): Promise<PengelolaContext> {
  const destinations = await getAssignedDestinations();
  const valid = requestedId && destinations.some((d) => d.id === requestedId);
  const selectedId = valid
    ? requestedId
    : destinations[0]?.id;
  if (!selectedId) return { destinations, destination: null };
  const destination = await getManagedDestination(selectedId);
  return {
    destinations,
    destination,
    requestedMissing: Boolean(requestedId && !valid) || undefined,
  };
}

/** Ambang keramaian dari backend (data dasar admin). Endpoint belum ada di backend. */
export async function getCrowdThresholds(): Promise<CrowdRule> {
  return apiFetch<CrowdRule>(PENGELOLA_ENDPOINTS.crowdThresholds);
}

/* ---------- Ringkasan ---------- */

export async function getRingkasan(
  destinationId: string,
  simulate?: PengelolaServiceSimulation
): Promise<RingkasanData> {
  return apiFetch<RingkasanData>(PENGELOLA_ENDPOINTS.summary(destinationId));
}

/* ---------- Input Pengunjung ---------- */

export async function getVisitorLog(
  destinationId: string,
  page = 1,
  simulate?: PengelolaServiceSimulation,
  pageSize = 4
): Promise<VisitorLogResult> {
  return apiFetch<VisitorLogResult>(PENGELOLA_ENDPOINTS.visitors(destinationId, page, pageSize));
}

/**
 * Seluruh baris log hari ini dalam satu payload. Halaman Input Pengunjung
 * memaginasi di klien agar baris baru bisa langsung ditambahkan ke state.
 */
export async function getVisitorDayLog(
  destinationId: string,
  simulate?: PengelolaServiceSimulation
): Promise<VisitorLogResult> {
  return getVisitorLog(destinationId, 1, simulate, 10_000);
}

/** Catat MASUK/KELUAR; dipanggil dari Server Action (setelah validasi ulang). */
export async function recordVisitorEntry(input: VisitorEntryInput): Promise<VisitorEntryResult> {
      return apiFetch<VisitorEntryResult>(PENGELOLA_ENDPOINTS.visitorEntry(input.destinationId), {
      method: "POST",
      body: JSON.stringify({ type: input.type, count: input.count }),
    });
  
}

/* ---------- Update Info Wisata ---------- */

export async function getDestinationInfo(
  destinationId: string,
  simulate?: PengelolaServiceSimulation
): Promise<DestinationInfo | null> {
      try {
      return await apiFetch<DestinationInfo>(PENGELOLA_ENDPOINTS.info(destinationId));
    } catch {
      return null;
    }
  
}

export async function saveDestinationInfo(input: DestinationInfoInput): Promise<{ savedAt: string }> {
      return apiFetch<{ savedAt: string }>(PENGELOLA_ENDPOINTS.info(input.destinationId), {
      method: "PUT",
      body: JSON.stringify(input),
    });
  
}

/* ---------- Verifikasi Usaha ---------- */

export async function getBusinessSubmissions(
  query: BusinessSubmissionQuery,
  simulate?: PengelolaServiceSimulation
): Promise<BusinessSubmissionListResult> {
  return apiFetch<BusinessSubmissionListResult>(PENGELOLA_ENDPOINTS.businessSubmissions(query));
}

export async function getBusinessSubmissionDetail(id: string): Promise<BusinessSubmissionDetail | null> {
      try {
      return await apiFetch<BusinessSubmissionDetail>(PENGELOLA_ENDPOINTS.businessSubmission(id));
    } catch {
      return null;
    }
  
}

/* ---------- Statistik ---------- */

export async function getPengelolaStatistics(
  destinationId: string,
  period?: StatisticsPeriod,
  simulate?: PengelolaServiceSimulation
): Promise<PengelolaStatistics> {
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 6 * 86_400_000).toISOString().slice(0, 10);
  const fallbackPeriod: StatisticsPeriod = { from: weekAgo, to: today };
  const activePeriod =
    period && Object.keys(validatePeriod(period.from, period.to, PENGELOLA_STATISTICS_RANGE)).length === 0
      ? period
      : fallbackPeriod;

  return apiFetch<PengelolaStatistics>(PENGELOLA_ENDPOINTS.statistics(destinationId, activePeriod));
}

/** Status filter untuk tab Verifikasi Usaha. */
export const PENGELOLA_BUSINESS_STATUSES: BusinessStatusFilter[] = ["ALL", "PENDING", "APPROVED", "REJECTED"];
