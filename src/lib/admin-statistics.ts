/**
 * Logika murni Statistik & KPI: parameter URL, pilihan periode, dan pembentuk CSV laporan.
 * Tanpa React / sumber data (dipakai klien, server, & route ekspor).
 *
 *   ?hari=30&halaman=2
 *
 * Backend hanya menghitung periode yang berakhir HARI INI, maksimal 90 hari, jadi periode
 * dipilih sebagai "N hari terakhir", bukan tanggal bebas.
 */
import type { StatisticsPeriod, StatisticsReport } from "@/types/admin";
import { formatDateLong, formatDateShort, formatDayOfMonth, formatRangeLong, formatRangeShort } from "@/utils/format";

/* ---------- URL ---------- */

export const STATISTICS_PARAMS = { days: "hari", page: "halaman" } as const;

export const STATISTICS_PERIODS = [7, 14, 30, 90];
export const DEFAULT_STATISTICS_DAYS = 7;
export const STATISTICS_PAGE_SIZE = 5;

/** "30" → 30; nilai di luar pilihan → 7 */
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

/** Query string ("?..." atau ""); nilai bawaan tidak ditulis. */
export function buildStatisticsSearch({ days, page }: { days?: number; page?: number }) {
  const sp = new URLSearchParams();
  if (days && days !== DEFAULT_STATISTICS_DAYS) sp.set(STATISTICS_PARAMS.days, String(days));
  if (page && page > 1) sp.set(STATISTICS_PARAMS.page, String(page));
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

/** "20–26 Oktober 2026", "28 September – 4 Oktober 2026", "26 Oktober 2026" — keterangan kartu & laporan */
export function describePeriod(p: StatisticsPeriod) {
  if (p.from === p.to) return formatDateLong(p.from);
  if (p.from.slice(0, 7) === p.to.slice(0, 7)) return `${formatDayOfMonth(p.from)}–${formatDateLong(p.to)}`;
  return formatRangeLong(p.from, p.to).replace(" — ", " – ");
}

/** "20–26 Okt 2026" / "26 Okt 2026" — keterangan ringkas (KPI, menu ekspor) */
export const describePeriodShort = (p: StatisticsPeriod) =>
  p.from === p.to ? formatDateShort(p.from) : formatRangeShort(p.from, p.to);

/* ---------- Ekspor ---------- */

export const statisticsExportFileName = (p: StatisticsPeriod, ext: "csv" | "pdf") =>
  `statistik-kpi_${p.from}_${p.to}.${ext}`;

/** Query route ekspor. `json` = laporan lengkap untuk tampilan cetak/PDF. */
export const statisticsExportSearch = (days: number, format: "csv" | "json") =>
  `?${new URLSearchParams({ [STATISTICS_PARAMS.days]: String(days), format })}`;

const csvCell = (value: string | number | null | undefined) => {
  if (value === null || value === undefined) return "";
  // Kata kunci & nama berasal dari pengguna: cegah dibaca Excel sebagai rumus
  const text = typeof value === "string" && /^[=+\-@\t]/.test(value) ? `'${value}` : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const csvRows = (rows: (string | number | null | undefined)[][]) => rows.map((r) => r.map(csvCell).join(",")).join("\r\n");

/**
 * CSV laporan (UTF-8 dengan BOM agar Excel membaca huruf dengan benar).
 * Angka ditulis mentah (titik desimal) supaya mudah diolah ulang; setiap bagian dipisah baris kosong.
 */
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
      ["Rating rata-rata (seluruh ulasan)", kpis.rating.average?.toFixed(2) ?? null, null],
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
        r.rating.average?.toFixed(1) ?? null,
        r.rating.reviewCount,
      ]),
    ]),
  ];
  return `﻿${sections.join("\r\n\r\n")}\r\n`;
}
