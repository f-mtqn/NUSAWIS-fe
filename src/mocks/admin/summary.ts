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

const day = (d: number) => `2026-10-${String(d).padStart(2, "0")}`;

const toDaily = (startDay: number, values: number[]): DailyValue[] =>
  values.map((value, i) => ({ date: day(startDay + i), value }));

interface PeriodSeries {
  visits: number[];
  searches: number[];
  activeUsers: number;
  categories: Omit<CategoryVisits, "id">[];
  startDay: number;
}

const WEEK_THIS: PeriodSeries = {
  startDay: 20,
  visits: [1200, 1400, 1600, 1300, 2100, 2600, 1800],
  searches: [800, 900, 1100, 1000, 1300, 1800, 1500],
  activeUsers: 2480,
  categories: [
    { name: "Objek Wisata", visits: 5400 },
    { name: "Kuliner", visits: 2400 },
    { name: "Akomodasi", visits: 1800 },
    { name: "Transportasi", visits: 900 },
    { name: "Kegiatan/Layanan Wisata", visits: 900 },
    { name: "Jasa Pemandu", visits: 600 },
  ],
};

const WEEK_PREV: PeriodSeries = {
  startDay: 13,
  visits: [1100, 1250, 1300, 1150, 1700, 2300, 1900],
  searches: [700, 820, 900, 880, 1200, 1500, 1300],
  activeUsers: 2210,
  categories: [
    { name: "Objek Wisata", visits: 4900 },
    { name: "Kuliner", visits: 2200 },
    { name: "Akomodasi", visits: 1500 },
    { name: "Transportasi", visits: 800 },
    { name: "Kegiatan/Layanan Wisata", visits: 700 },
    { name: "Jasa Pemandu", visits: 600 },
  ],
};

/** 1–26 Okt: data harian dibuat deterministik supaya grafik tetap stabil. */
const MONTH_TO_DATE: PeriodSeries = {
  startDay: 1,
  visits: Array.from({ length: 26 }, (_, i) => 1000 + ((i * 37) % 9) * 140 + (i % 7 >= 5 ? 700 : 0)),
  searches: Array.from({ length: 26 }, (_, i) => 650 + ((i * 53) % 8) * 90 + (i % 7 >= 5 ? 450 : 0)),
  activeUsers: 7920,
  categories: [
    { name: "Objek Wisata", visits: 19800 },
    { name: "Kuliner", visits: 8600 },
    { name: "Akomodasi", visits: 6400 },
    { name: "Transportasi", visits: 3300 },
    { name: "Kegiatan/Layanan Wisata", visits: 2900 },
    { name: "Jasa Pemandu", visits: 2100 },
  ],
};

const SERIES_BY_PERIOD: Record<string, { current: PeriodSeries; previous?: PeriodSeries }> = {
  "2026-10-20_2026-10-26": { current: WEEK_THIS, previous: WEEK_PREV },
  "2026-10-13_2026-10-19": { current: WEEK_PREV },
  "2026-10-01_2026-10-26": { current: MONTH_TO_DATE },
};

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

const BUSINESS_ITEMS: BusinessSubmissionItem[] = [
  {
    id: "usa-112",
    businessName: "Kedai Tepi Aruna",
    ownerName: "Rani",
    destinationName: "Taman Lembah Aruna",
    submittedAt: "2026-10-26T09:20:00+07:00",
    status: "PENDING",
  },
  {
    id: "usa-109",
    businessName: "Kedai Seroja",
    ownerName: "Laila",
    destinationName: "Danau Seroja",
    submittedAt: "2026-10-25T16:02:00+07:00",
    status: "PENDING",
  },
];

/* ---------- Builder ---------- */

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function buildMockAdminSummary(periodId: string): AdminSummary | null {
  const period = MOCK_PERIODS.find((p) => p.id === periodId);
  const series = SERIES_BY_PERIOD[periodId];
  if (!period || !series) return null;

  const { current, previous } = series;

  return {
    period,
    availablePeriods: MOCK_PERIODS,
    updatedAt: "2026-10-26T10:30:00+07:00",
    destinations: {
      total: 120,
      byStatus: { DRAFT: 18, VERIFIED: 22, PUBLISHED: 80 },
      asOf: period.end,
    },
    pendingBusinesses: { total: 12, asOf: period.end },
    activeUsers: { total: current.activeUsers, previousTotal: previous?.activeUsers },
    visits: {
      total: sum(current.visits),
      previousTotal: previous ? sum(previous.visits) : undefined,
      daily: toDaily(current.startDay, current.visits),
    },
    searches: {
      total: sum(current.searches),
      previousTotal: previous ? sum(previous.searches) : undefined,
      daily: toDaily(current.startDay, current.searches),
    },
    topCategories: current.categories.map((c, i) => ({ id: `cat-${i + 1}`, ...c })),
    reviewQueue: { total: 40, items: REVIEW_ITEMS },
    businessQueue: { pendingTotal: 12, items: BUSINESS_ITEMS },
  };
}

/** Versi kosong, untuk menguji tampilan empty state (?simulate=empty). */
export function buildEmptyAdminSummary(periodId: string): AdminSummary | null {
  const base = buildMockAdminSummary(periodId);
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
