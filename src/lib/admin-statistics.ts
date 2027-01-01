import type { StatisticsPeriod, StatisticsReport } from "@/types/admin";
import { formatDateLong, formatDateShort, formatDayOfMonth, formatRangeLong, formatRangeShort } from "@/utils/format";

/* ---------- URL ---------- */

export const STATISTICS_PARAMS = { days: "hari", page: "halaman" } as const;

export const STATISTICS_PERIODS = [7, 14, 30, 90];
export const DEFAULT_STATISTICS_DAYS = 7;
export const STATISTICS_PAGE_SIZE = 5;

export const toPeriodDays = (value?: string) =>
  STATISTICS_PERIODS.find((n) => String(n) === value) ?? DEFAULT_STATISTICS_DAYS;

export const periodLabel = (days: number) => `${days} hari terakhir`;

export interface StatisticsPageState {
  days: number;
  page: number;
}

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseStatisticsParams(params: RawParams): StatisticsPageState {
  const page = Number.parseInt(first(params[STATISTICS_PARAMS.page]) ?? "", 10);
  return {
    days: toPeriodDays(first(params[STATISTICS_PARAMS.days])?.trim()),
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

export function buildStatisticsSearch({ days, page }: { days?: number; page?: number }) {
  const sp = new URLSearchParams();
  if (days && days !== DEFAULT_STATISTICS_DAYS) sp.set(STATISTICS_PARAMS.days, String(days));
  if (page && page > 1) sp.set(STATISTICS_PARAMS.page, String(page));
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export function describePeriod(p: StatisticsPeriod) {
  if (p.from === p.to) return formatDateLong(p.from);
  if (p.from.slice(0, 7) === p.to.slice(0, 7)) return `${formatDayOfMonth(p.from)}–${formatDateLong(p.to)}`;
  return formatRangeLong(p.from, p.to).replace(" — ", " – ");
}

export const describePeriodShort = (p: StatisticsPeriod) =>
  p.from === p.to ? formatDateShort(p.from) : formatRangeShort(p.from, p.to);

/* ---------- Ekspor ---------- */

export const statisticsExportFileName = (p: StatisticsPeriod, ext: "csv" | "pdf") =>
  `statistik-kpi_${p.from}_${p.to}.${ext}`;

export const statisticsExportSearch = (days: number, format: "csv" | "json") =>
  `?${new URLSearchParams({ [STATISTICS_PARAMS.days]: String(days), format })}`;

const toDecimals = (value: number | null | undefined, digits: number) =>
  value === null || value === undefined ? null : value.toFixed(digits).replace(".", ",");

const csvCell = (value: string | number | null | undefined) => {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return String(value).replace(".", ",");
  const text = /^[=+\-@\t]/.test(value) ? `'${value}` : value;
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const csvRows = (rows: (string | number | null | undefined)[][]) => rows.map((r) => r.map(csvCell).join(";")).join("\r\n");

export function buildStatisticsCsv(report: StatisticsReport, scope = "Seluruh Kabupaten ABC"): string {
  const { overview, ranking } = report;
  const { kpis, period } = overview;
  const sections = [
    csvRows([
      ["Laporan", "Statistik & KPI NUSAWIS"],
      ["Cakupan", scope],
      ["Periode mulai", period.from],
      ["Periode selesai", period.to],
      ["Diperbarui", overview.updatedAt],
    ]),
    csvRows([
      ["Indikator", "Nilai", "Periode sebelumnya"],
      ["Total kunjungan (jumlah masuk)", kpis.visits.total, kpis.visits.previousTotal],
      ["Halaman destinasi dilihat", kpis.pageViews.total, kpis.pageViews.previousTotal],
      ["Total pencarian", kpis.searches.total, kpis.searches.previousTotal],
      ["Rating rata-rata (seluruh ulasan)", toDecimals(kpis.rating.average, 2), null],
      ["Jumlah seluruh ulasan", kpis.rating.reviewCount, null],
      ["Ulasan baru pada periode", kpis.rating.newInPeriod, null],
    ]),
    csvRows([
      ["Tanggal", "Kunjungan", "Pencarian"],
      ...overview.visitsDaily.map((d, i) => [d.date, d.value, overview.searchesDaily[i]?.value ?? null]),
    ]),
    csvRows([["Kategori", "Destinasi terbit"], ...overview.categories.map((c) => [c.name, c.count])]),
    csvRows([["Kata kunci pencarian", "Jumlah"], ...overview.topKeywords.map((k) => [k.keyword, k.count])]),
    csvRows([
      ["Peringkat", "Destinasi", "Kategori", "Halaman dilihat", "Rating", "Ulasan"],
      ...ranking.map((r) => [
        r.rank,
        r.destination.name,
        r.category.name,
        r.pageViews,
        toDecimals(r.rating.average, 1),
        r.rating.reviewCount,
      ]),
    ]),
  ];
  return `﻿${sections.join("\r\n\r\n")}\r\n`;
}
