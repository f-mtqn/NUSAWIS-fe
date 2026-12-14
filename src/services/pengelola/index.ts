/**
 * Service layer area Pengelola Wisata — SATU-SATUNYA tempat yang tahu sumber data.
 *
 * Saat ini memakai mock. Untuk beralih ke backend:
 *   1. isi NEXT_PUBLIC_API_URL dan set NEXT_PUBLIC_USE_MOCK=false
 *   2. sesuaikan path di PENGELOLA_ENDPOINTS bila berbeda
 * Komponen UI dan halaman tidak perlu diubah.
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
import { DEFAULT_CROWD_RULE, crowdSnapshot, validateVisitorCount } from "@/lib/pengelola";
import { PENGELOLA_STATISTICS_RANGE, validatePeriod } from "@/lib/pengelola-statistics";
import { getMockAccountStore } from "@/mocks/admin/accounts";
import { getMockMasterDataStore } from "@/mocks/admin/master-data";
import {
  DEFAULT_DESTINATION_ID,
  MOCK_FACILITY_OPTIONS,
  MOCK_PENGELOLA_ACCOUNT_ID,
  getMockAssignedDestinations,
  getMockManagedDestination,
  isMockAssignedDestination,
} from "@/mocks/pengelola/destinations";
import { getMockManagedBusinessDetail, getMockManagedBusinessRows } from "@/mocks/pengelola/business";
import { getMockStatistics, MOCK_PENGELOLA_DEFAULT_PERIOD } from "@/mocks/pengelola/statistics";
import { MOCK_OVERVIEW_PERIOD, getMockVisits } from "@/mocks/pengelola/overview";
import {
  MOCK_PENGELOLA_TODAY,
  appendMockVisitorEntry,
  getMockVisitorLog,
  getMockVisitorTotals,
  getMockVisitorUpdatedAt,
} from "@/mocks/pengelola/visitor-log";
import { getMockDestinationPhotos, getMockVisitInfo, saveMockVisitInfo } from "@/mocks/pengelola/visit-info";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK !== "false" || !process.env.NEXT_PUBLIC_API_URL;

/** Simulasi kondisi untuk mode mock: ?simulate=loading|empty|error */
export type PengelolaServiceSimulation = "empty" | "error" | "slow";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** api.ts melempar error saat diimpor jika env belum ada, jadi diimpor secara lazy. */
async function apiFetch<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const { fetcher } = await import("@/services/api");
  return fetcher<T>(endpoint, { cache: "no-store", ...init });
}

export const PENGELOLA_ENDPOINTS = {
  profile: "/pengelola/me",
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

const BUSINESS_PAGE_SIZE = 5;

/* ---------- Akun & destinasi ---------- */

export const getPengelolaProfile = cache(async (): Promise<PengelolaProfile> => {
  if (USE_MOCK) {
    const account = getMockAccountStore().find((a) => a.id === MOCK_PENGELOLA_ACCOUNT_ID);
    return {
      id: account?.id ?? MOCK_PENGELOLA_ACCOUNT_ID,
      name: account?.name ?? "Budi",
      role: "PENGELOLA",
      assignmentCount: getMockAssignedDestinations().length,
    };
  }
  return apiFetch<PengelolaProfile>(PENGELOLA_ENDPOINTS.profile);
});

export async function getAssignedDestinations(): Promise<AssignedDestination[]> {
  if (USE_MOCK) return getMockAssignedDestinations();
  return apiFetch<AssignedDestination[]>(PENGELOLA_ENDPOINTS.destinations);
}

/** Api publik service: destinasi terpilih (atau bawaan) + seluruh penugasan. */
export async function getManagedDestination(id?: string): Promise<ManagedDestination | null> {
  if (!USE_MOCK) {
    if (!id) return null;
    try {
      return await apiFetch<ManagedDestination>(PENGELOLA_ENDPOINTS.destination(id));
    } catch {
      return null;
    }
  }
  return getMockManagedDestination(id);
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
    : destinations.find((d) => d.id === DEFAULT_DESTINATION_ID)?.id ?? destinations[0]?.id;
  if (!selectedId) return { destinations, destination: null };
  const destination = await getManagedDestination(selectedId);
  return {
    destinations,
    destination,
    requestedMissing: Boolean(requestedId && !valid) || undefined,
  };
}

function requireMockDestination(id: string): ManagedDestination {
  const destination = getMockManagedDestination(id);
  if (!destination || destination.id !== id) {
    throw new Error("NOT_FOUND: Destinasi tidak ditemukan atau tidak ditugaskan kepada Anda.");
  }
  return destination;
}

/** Ambang keramaian mengikuti data dasar admin (40/75 pada data contoh). */
function crowdRule() {
  if (!USE_MOCK) return DEFAULT_CROWD_RULE;
  const { thresholds } = getMockMasterDataStore();
  return { quietBelow: thresholds.quietBelow, busyAbove: thresholds.busyAbove };
}

/** Ambang keramaian untuk legenda (sumber sama dengan yang dipakai menghitung status). */
export async function getCrowdThresholds(): Promise<CrowdRule> {
  return crowdRule();
}

function crowdFor(destination: ManagedDestination, current: number) {
  return crowdSnapshot({
    current,
    capacity: destination.capacity,
    rule: crowdRule(),
    updatedAt: USE_MOCK ? getMockVisitorUpdatedAt() : new Date().toISOString(),
  });
}

/* ---------- Ringkasan ---------- */

export async function getRingkasan(
  destinationId: string,
  simulate?: PengelolaServiceSimulation
): Promise<RingkasanData> {
  if (!USE_MOCK) return apiFetch<RingkasanData>(PENGELOLA_ENDPOINTS.summary(destinationId));

  await wait(simulate === "slow" ? 2_500 : 400);
  if (simulate === "error") throw new Error("Gagal memuat ringkasan destinasi (simulasi).");

  const destination = requireMockDestination(destinationId);
  const assigned = getMockAssignedDestinations();
  const visits = getMockVisits(destinationId);
  const pendingRows = getMockManagedBusinessRows(destinationId).filter((row) => row.status === "PENDING");

  if (simulate === "empty") {
    return {
      destination,
      assigned,
      updatedAt: "",
      metrics: {
        current: 0,
        capacity: destination.capacity,
        percent: 0,
        level: "SEPI",
        available: destination.capacity,
        rating: { average: 0, reviewCount: 0 },
      },
      visits: { period: { ...MOCK_OVERVIEW_PERIOD }, daily: [], total: 0 },
      today: { date: MOCK_PENGELOLA_TODAY, updatedAt: "", entries: 0, exits: 0, inside: 0 },
      pending: { total: 0 },
    };
  }

  const totals = getMockVisitorTotals(destinationId);
  const crowd = crowdFor(destination, totals.inside);
  const latestPending = pendingRows[0];

  return {
    destination,
    assigned,
    updatedAt: crowd.updatedAt,
    metrics: {
      current: crowd.current,
      capacity: crowd.capacity,
      percent: crowd.percent,
      level: crowd.level,
      available: crowd.available,
      rating: destination.rating,
    },
    visits,
    today: {
      date: MOCK_PENGELOLA_TODAY,
      updatedAt: crowd.updatedAt,
      entries: totals.entries,
      exits: totals.exits,
      inside: totals.inside,
    },
    pending: {
      total: pendingRows.length,
      latest: latestPending
        ? {
            businessName: latestPending.businessName,
            status: latestPending.status,
            submittedAt: latestPending.submittedAt,
          }
        : undefined,
    },
  };
}

/* ---------- Input Pengunjung ---------- */

export async function getVisitorLog(
  destinationId: string,
  page = 1,
  simulate?: PengelolaServiceSimulation,
  pageSize = 4
): Promise<VisitorLogResult> {
  if (!USE_MOCK) return apiFetch<VisitorLogResult>(PENGELOLA_ENDPOINTS.visitors(destinationId, page, pageSize));

  await wait(simulate === "slow" ? 2_500 : 350);
  if (simulate === "error") throw new Error("Gagal memuat riwayat pencatatan (simulasi).");

  const destination = requireMockDestination(destinationId);
  const all: VisitorLogEntry[] = simulate === "empty" ? [] : getMockVisitorLog(destinationId);
  const totals =
    simulate === "empty"
      ? { entries: 0, exits: 0, inside: 0 }
      : getMockVisitorTotals(destinationId);

  const size = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(all.length / size));
  const activePage = Math.min(Math.max(1, page), totalPages);
  return {
    items: all.slice((activePage - 1) * size, activePage * size),
    page: activePage,
    pageSize: size,
    totalItems: all.length,
    totalPages,
    destinationId: destination.id,
    date: all[0]?.at.slice(0, 10) ?? MOCK_PENGELOLA_TODAY,
    updatedAt: simulate === "empty" ? "" : USE_MOCK ? getMockVisitorUpdatedAt() : new Date().toISOString(),
    totals,
  };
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
  if (!USE_MOCK) {
    return apiFetch<VisitorEntryResult>(PENGELOLA_ENDPOINTS.visitorEntry(input.destinationId), {
      method: "POST",
      body: JSON.stringify({ type: input.type, count: input.count }),
    });
  }

  await wait(450);
  const destination = requireMockDestination(input.destinationId);
  if (!isMockAssignedDestination(destination.id)) {
    throw new Error("NOT_FOUND: Destinasi tidak ditugaskan kepada Anda.");
  }

  const totals = getMockVisitorTotals(destination.id);
  const error = validateVisitorCount({ type: input.type, count: input.count, inside: totals.inside });
  if (error) throw new Error(`VALIDATION: ${error}`);

  const { entry } = appendMockVisitorEntry(destination.id, input.type, input.count);
  const nextTotals = getMockVisitorTotals(destination.id);
  return {
    ok: true,
    entry,
    totals: nextTotals,
    crowd: crowdFor(destination, nextTotals.inside),
  };
}

/* ---------- Update Info Wisata ---------- */

export async function getDestinationInfo(
  destinationId: string,
  simulate?: PengelolaServiceSimulation
): Promise<DestinationInfo | null> {
  if (!USE_MOCK) {
    try {
      return await apiFetch<DestinationInfo>(PENGELOLA_ENDPOINTS.info(destinationId));
    } catch {
      return null;
    }
  }

  await wait(simulate === "slow" ? 2_500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat informasi destinasi (simulasi).");

  const destination = requireMockDestination(destinationId);
  const record = getMockVisitInfo(destinationId);
  const empty = simulate === "empty";

  return {
    ...destination,
    description: empty ? "" : record?.description ?? "",
    operatingDays: empty ? "" : record?.operatingDays ?? "",
    hours: empty ? { open: "", close: "" } : record?.hours ?? { open: "", close: "" },
    contact: empty ? "" : record?.contact ?? "",
    price: empty ? { min: 0, max: 0 } : record?.price ?? { min: 0, max: 0 },
    facilityOptions: MOCK_FACILITY_OPTIONS,
    facilityIds:
      empty
        ? []
        : (record?.facilityIds ?? []).filter((id) => MOCK_FACILITY_OPTIONS.some((option) => option.id === id)),
    photos: empty ? [] : getMockDestinationPhotos(destinationId),
    savedAt: empty ? "" : record?.savedAt ?? "",
  };
}

export async function saveDestinationInfo(input: DestinationInfoInput): Promise<{ savedAt: string }> {
  if (!USE_MOCK) {
    return apiFetch<{ savedAt: string }>(PENGELOLA_ENDPOINTS.info(input.destinationId), {
      method: "PUT",
      body: JSON.stringify(input),
    });
  }

  await wait(600);
  const destination = requireMockDestination(input.destinationId);
  const { savedAt } = saveMockVisitInfo(destination.id, {
    description: input.description,
    operatingDays: input.operatingDays,
    hours: input.hours,
    contact: input.contact,
    price: input.price,
    facilityIds: input.facilityIds,
  });
  return { savedAt };
}

/* ---------- Verifikasi Usaha ---------- */

export async function getBusinessSubmissions(
  query: BusinessSubmissionQuery,
  simulate?: PengelolaServiceSimulation
): Promise<BusinessSubmissionListResult> {
  if (!USE_MOCK) return apiFetch<BusinessSubmissionListResult>(PENGELOLA_ENDPOINTS.businessSubmissions(query));

  await wait(simulate === "slow" ? 2_500 : 350);
  if (simulate === "error") throw new Error("Gagal memuat pengajuan usaha (simulasi).");

  const destination = requireMockDestination(query.destinationId);
  const all = simulate === "empty" ? [] : getMockManagedBusinessRows(destination.id);
  const statusCounts: BusinessSubmissionListResult["statusCounts"] = {
    ALL: all.length,
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
  };
  all.forEach((row) => statusCounts[row.status]++);

  const filtered = all.filter((row) => query.status === "ALL" || row.status === query.status);
  const totalPages = Math.max(1, Math.ceil(filtered.length / BUSINESS_PAGE_SIZE));
  const page = Math.min(Math.max(1, query.page ?? 1), totalPages);
  return {
    items: filtered.slice((page - 1) * BUSINESS_PAGE_SIZE, page * BUSINESS_PAGE_SIZE),
    page,
    pageSize: BUSINESS_PAGE_SIZE,
    totalItems: filtered.length,
    totalPages,
    statusCounts,
    scopeTotal: all.length,
  };
}

export async function getBusinessSubmissionDetail(id: string): Promise<BusinessSubmissionDetail | null> {
  if (!USE_MOCK) {
    try {
      return await apiFetch<BusinessSubmissionDetail>(PENGELOLA_ENDPOINTS.businessSubmission(id));
    } catch {
      return null;
    }
  }
  await wait(200);
  return getMockManagedBusinessDetail(id);
}

/* ---------- Statistik ---------- */

export async function getPengelolaStatistics(
  destinationId: string,
  period?: StatisticsPeriod,
  simulate?: PengelolaServiceSimulation
): Promise<PengelolaStatistics> {
  const fallbackPeriod = MOCK_PENGELOLA_DEFAULT_PERIOD;
  const activePeriod =
    period && Object.keys(validatePeriod(period.from, period.to, PENGELOLA_STATISTICS_RANGE)).length === 0
      ? period
      : fallbackPeriod;

  if (!USE_MOCK) return apiFetch<PengelolaStatistics>(PENGELOLA_ENDPOINTS.statistics(destinationId, activePeriod));

  await wait(simulate === "slow" ? 2_500 : 350);
  if (simulate === "error") throw new Error("Gagal memuat statistik destinasi (simulasi).");

  const destination = requireMockDestination(destinationId);
  if (simulate === "empty") {
    return {
      destinationId: destination.id,
      period: { ...activePeriod },
      availableRange: { ...PENGELOLA_STATISTICS_RANGE },
      updatedAt: `${activePeriod.to}T10:30:00+07:00`,
      currentVisitors: 0,
      kpis: { visits: 0, searches: 0, rating: { average: 0, reviewCount: 0 } },
      visitsDaily: [],
      searchTerms: [],
      searchTotal: 0,
      ratingTrend: [],
    };
  }

  return {
    ...getMockStatistics(destination.id, activePeriod),
    currentVisitors: getMockVisitorTotals(destination.id).inside,
  };
}

/** Status filter untuk tab Verifikasi Usaha. */
export const PENGELOLA_BUSINESS_STATUSES: BusinessStatusFilter[] = ["ALL", "PENDING", "APPROVED", "REJECTED"];
