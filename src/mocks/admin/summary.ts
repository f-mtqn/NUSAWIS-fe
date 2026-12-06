/**
 * Data contoh (fiktif) untuk halaman Admin › Ringkasan.
 * HANYA diimpor oleh service layer (src/services/admin). Komponen UI tidak boleh
 * mengimpor file ini secara langsung.
 */
import type {
  AdminProfile,
  AdminSummary,
  BusinessSubmissionItem,
  CategoryVisits,
  DailyValue,
  DestinationReviewItem,
  ReportingPeriod,
} from "@/types/admin";
import { getMockMasterDataStore } from "./master-data";
import { MOCK_STATISTICS_UPDATED_AT, STAT_CATEGORY_IDS, getMockDailyActivity, mockActiveUsers } from "./statistics";

export const MOCK_ADMIN_PROFILE: AdminProfile = {
  id: "adm-001",
  name: "Sinta",
  role: "ADMIN",
  organization: "Pemerintah / Diskominfo",
};

export const MOCK_PERIODS: ReportingPeriod[] = [
  { id: "2026-10-20_2026-10-26", start: "2026-10-20", end: "2026-10-26" },
  { id: "2026-10-13_2026-10-19", start: "2026-10-13", end: "2026-10-19" },
  { id: "2026-10-01_2026-10-26", start: "2026-10-01", end: "2026-10-26" },
];

export const DEFAULT_PERIOD_ID = MOCK_PERIODS[0].id;

/* ---------- Data per periode ---------- */

/*
 * Angka periode (kunjungan, pencarian, pengguna aktif, kategori) dibaca dari store
 * harian bersama Statistik & KPI (mocks/admin/statistics.ts) sehingga kedua halaman
 * selalu sama. Hanya minggu ini yang punya pembanding (minggu sebelumnya).
 */
const PREVIOUS_PERIOD: Record<string, string> = {
  "2026-10-20_2026-10-26": "2026-10-13_2026-10-19",
};

function periodSeries(period: ReportingPeriod) {
  const days = getMockDailyActivity({ from: period.start, to: period.end });
  const visits: DailyValue[] = days.map((d) => ({ date: d.date, value: d.visits }));
  const searches: DailyValue[] = days.map((d) => ({ date: d.date, value: d.searches }));
  const totalVisits = sum(visits.map((v) => v.value));
  const names = new Map(getMockMasterDataStore().categories.map((c) => [c.id, c.name]));
  const categories: CategoryVisits[] = STAT_CATEGORY_IDS.map((id, i) => ({
    id,
    name: names.get(id) ?? id,
    visits: sum(days.map((d) => d.categories[i])),
  })).sort((a, b) => b.visits - a.visits);
  return {
    visits,
    searches,
    categories,
    activeUsers: mockActiveUsers({ from: period.start, to: period.end }, totalVisits),
  };
}

/* ---------- Data kumulatif (tidak bergantung periode) ---------- */

const REVIEW_ITEMS: DestinationReviewItem[] = [
  {
    id: "dst-018",
    name: "Danau Seroja",
    district: "Seroja",
    status: "VERIFIED",
    reviewNote: "Siap diterbitkan",
    updatedAt: "2026-10-25T08:12:00+07:00",
  },
  {
    id: "dst-042",
    name: "Kedai Bukit Senja",
    district: "Aruna",
    status: "DRAFT",
    reviewNote: "Koordinat belum lengkap",
    updatedAt: "2026-10-24T14:40:00+07:00",
  },
  {
    id: "dst-057",
    name: "Wisma Seroja",
    district: "Seroja",
    status: "VERIFIED",
    reviewNote: "Periksa foto terbaru",
    updatedAt: "2026-10-23T10:05:00+07:00",
  },
];

/* ---------- Builder ---------- */

/**
 * Antrean usaha TIDAK ditulis di sini: service menghitungnya dari store
 * Verifikasi Usaha (mocks/admin/business-submissions.ts) lalu meneruskannya.
 */
export interface SummaryBusinessQueue {
  pendingTotal: number;
  items: BusinessSubmissionItem[];
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function buildMockAdminSummary(periodId: string, business: SummaryBusinessQueue): AdminSummary | null {
  const period = MOCK_PERIODS.find((p) => p.id === periodId);
  if (!period) return null;

  const current = periodSeries(period);
  const previousPeriod = MOCK_PERIODS.find((p) => p.id === PREVIOUS_PERIOD[periodId]);
  const previous = previousPeriod ? periodSeries(previousPeriod) : undefined;

  return {
    period,
    availablePeriods: MOCK_PERIODS,
    updatedAt: MOCK_STATISTICS_UPDATED_AT,
    destinations: {
      total: 120,
      byStatus: { DRAFT: 18, VERIFIED: 22, PUBLISHED: 80 },
      asOf: period.end,
    },
    pendingBusinesses: { total: business.pendingTotal, asOf: period.end },
    activeUsers: { total: current.activeUsers, previousTotal: previous?.activeUsers },
    visits: {
      total: sum(current.visits.map((v) => v.value)),
      previousTotal: previous ? sum(previous.visits.map((v) => v.value)) : undefined,
      daily: current.visits,
    },
    searches: {
      total: sum(current.searches.map((v) => v.value)),
      previousTotal: previous ? sum(previous.searches.map((v) => v.value)) : undefined,
      daily: current.searches,
    },
    topCategories: current.categories,
    reviewQueue: { total: 40, items: REVIEW_ITEMS },
    businessQueue: business,
  };
}

/** Versi kosong, untuk menguji tampilan empty state (?simulate=empty). */
export function buildEmptyAdminSummary(periodId: string): AdminSummary | null {
  const base = buildMockAdminSummary(periodId, { pendingTotal: 0, items: [] });
  if (!base) return null;
  return {
    ...base,
    destinations: { ...base.destinations, total: 0, byStatus: { DRAFT: 0, VERIFIED: 0, PUBLISHED: 0 } },
    pendingBusinesses: { ...base.pendingBusinesses, total: 0 },
    activeUsers: { total: 0 },
    visits: { total: 0, daily: [] },
    searches: { total: 0, daily: [] },
    topCategories: [],
    reviewQueue: { total: 0, items: [] },
    businessQueue: { pendingTotal: 0, items: [] },
  };
}
