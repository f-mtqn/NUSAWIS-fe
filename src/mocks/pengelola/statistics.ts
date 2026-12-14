/**
 * Data contoh Statistik Pengelola per destinasi.
 *
 * Minggu 20–26 Oktober 2026 memakai angka desain (kunjungan 1.200, pencarian 96,
 * rating 4,4→4,6). Periode lain dibangkitkan deterministik dari tanggal agar
 * "Terapkan periode" tetap berfungsi tanpa kontrak backend baru.
 */
import type { DailyValue, StatisticsPeriod } from "@/types/admin";
import type { PengelolaStatistics, SearchTermRow } from "@/types/pengelola";
import { PENGELOLA_STATISTICS_RANGE, sharePercent } from "@/lib/pengelola-statistics";

const DATES = [
  "2026-10-20",
  "2026-10-21",
  "2026-10-22",
  "2026-10-23",
  "2026-10-24",
  "2026-10-25",
  "2026-10-26",
];

const WEEK: StatisticsPeriod = { from: "2026-10-20", to: "2026-10-26" };

interface Seed {
  visits: number[];
  searches: number[];
  terms: { term: string; count: number }[];
  rating: number[];
  reviewCount: number;
}

const SEED: Record<string, Seed> = {
  "dst-001": {
    visits: [120, 140, 160, 130, 210, 260, 180],
    searches: [10, 12, 14, 11, 17, 20, 12],
    terms: [
      { term: "taman lembah aruna", count: 42 },
      { term: "taman aruna", count: 32 },
      { term: "piknik aruna", count: 22 },
    ],
    rating: [4.4, 4.4, 4.5, 4.5, 4.6, 4.6, 4.6],
    reviewCount: 28,
  },
  "dst-018": {
    visits: [90, 110, 130, 120, 180, 220, 150],
    searches: [8, 10, 12, 9, 14, 17, 10],
    terms: [
      { term: "danau seroja", count: 36 },
      { term: "danau aruna", count: 26 },
      { term: "sewa perahu seroja", count: 18 },
    ],
    rating: [4.3, 4.3, 4.4, 4.4, 4.5, 4.5, 4.5],
    reviewCount: 24,
  },
};

const DAY_MS = 86_400_000;
const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const addDays = (iso: string, days: number) => toIso(toTime(iso) + days * DAY_MS);

function eachDay(period: StatisticsPeriod): string[] {
  const count = Math.round((toTime(period.to) - toTime(period.from)) / DAY_MS) + 1;
  return Array.from({ length: Math.max(0, count) }, (_, i) => addDays(period.from, i));
}

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Kunjungan deterministik untuk tanggal di luar minggu desain. */
function generatedVisits(destinationId: string, date: string) {
  const weekend = [0, 6].includes(new Date(`${date}T12:00:00Z`).getUTCDay());
  return 80 + (hash(`${destinationId}:${date}`) % 10) * 14 + (weekend ? 60 : 0);
}

/** Bagi bilangan bulat sesuai bobot (largest remainder). */
function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (total <= 0 || sum <= 0) return weights.map(() => 0);
  const exact = weights.map((w) => (total * w) / sum);
  const result = exact.map(Math.floor);
  let left = total - result.reduce((a, b) => a + b, 0);
  const order = exact.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) result[order[k].i]++;
  return result;
}

function termsFor(destinationId: string, base: Seed | undefined, total: number): SearchTermRow[] {
  const baseTerms =
    base?.terms ??
    [
      { term: "taman lembah aruna", count: 40 },
      { term: "wisata aruna", count: 32 },
      { term: "piknik keluarga", count: 24 },
    ];
  const counts = base
    ? baseTerms.map((t) => t.count)
    : allocate(total, [40, 32, 24]);
  const allocated = base ? allocate(total, counts) : counts;
  return baseTerms.map((t, i) => ({
    term: t.term,
    count: allocated[i],
    share: sharePercent(allocated[i], total),
  }));
}

export function getMockStatistics(destinationId: string, period: StatisticsPeriod): PengelolaStatistics {
  const base = SEED[destinationId];
  const days = eachDay(period);
  const inSeedWeek = days.length > 0 && days.every((date) => DATES.includes(date));

  const visitsDaily: DailyValue[] = days.map((date) => {
    const index = DATES.indexOf(date);
    const value = inSeedWeek && base ? base.visits[index] : generatedVisits(destinationId, date);
    return { date, value };
  });

  const searches = days.map((date) => {
    const index = DATES.indexOf(date);
    if (inSeedWeek && base) return base.searches[index];
    return Math.max(1, Math.round(generatedVisits(destinationId, date) * 0.08));
  });
  const searchTotal = searches.reduce((sum, value) => sum + value, 0);

  const ratingTrend = days.map((date, i) => {
    const index = DATES.indexOf(date);
    if (inSeedWeek && base) return { date, value: base.rating[index] };
    const final = base?.rating[base.rating.length - 1] ?? 4.4;
    const start = Math.max(4, final - 0.3);
    const value = days.length === 1 ? final : start + ((final - start) * i) / (days.length - 1);
    return { date, value: Math.round(value * 10) / 10 };
  });

  const lastRating = ratingTrend[ratingTrend.length - 1]?.value ?? base?.rating[base.rating.length - 1] ?? 4.4;

  return {
    destinationId,
    period: { ...period },
    availableRange: { ...PENGELOLA_STATISTICS_RANGE },
    updatedAt: `${period.to}T10:30:00+07:00`,
    currentVisitors: 0,
    kpis: {
      visits: visitsDaily.reduce((sum, d) => sum + d.value, 0),
      searches: searchTotal,
      rating: { average: lastRating, reviewCount: base?.reviewCount ?? 12 },
    },
    visitsDaily,
    searchTerms: termsFor(destinationId, base, searchTotal),
    searchTotal,
    ratingTrend,
  };
}

/** 7 hari terakhir pada rentang data (periode bawaan bila URL kosong). */
export const MOCK_PENGELOLA_DEFAULT_PERIOD: StatisticsPeriod = { ...WEEK };
