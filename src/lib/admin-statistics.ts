/**
 * Logika murni Statistik & KPI: parameter URL, validasi periode, periode pembanding,
 * dan pembentuk CSV laporan. Tanpa React / sumber data (dipakai klien, server, & route ekspor).
 *
 *   ?dari=2026-10-13&sampai=2026-10-19&halaman=2
 */
import type { StatisticsPeriod, StatisticsReport } from "@/types/admin";
import { formatDateLong, formatDateShort, formatDayOfMonth, formatRangeLong, formatRangeShort } from "@/utils/format";
import { addDays, isIsoDate, rangeLengthDays } from "./admin-audit-log";

/* ---------- URL ---------- */

export const STATISTICS_PARAMS = {
  from: "dari",
  to: "sampai",
  page: "halaman",
  simulate: "simulate",
} as const;

/** Desain: "Menampilkan 1–5 dari 120 data · Halaman 1 dari 24" */
export const STATISTICS_PAGE_SIZE = 5;
export const STATISTICS_MAX_RANGE_DAYS = 366;

export interface StatisticsPageState {
  /** Periode dari URL; kosong = periode bawaan sumber data */
  period?: StatisticsPeriod;
  page: number;
  /** dari/sampai di URL tidak valid → kembali ke bawaan */
  periodInvalid?: boolean;
  simulate?: string;
}

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseStatisticsParams(params: RawParams): StatisticsPageState {
  const from = first(params[STATISTICS_PARAMS.from])?.trim();
  const to = first(params[STATISTICS_PARAMS.to])?.trim();
  const page = Number.parseInt(first(params[STATISTICS_PARAMS.page]) ?? "", 10);
  const hasPeriod = Boolean(from || to);
  const valid = hasPeriod && !hasErrors(validateStatisticsPeriod(from ?? "", to ?? ""));

  return {
    period: valid ? { from: from!, to: to! } : undefined,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    periodInvalid: hasPeriod && !valid ? true : undefined,
    simulate: first(params[STATISTICS_PARAMS.simulate]) || undefined,
  };
}

export const isSamePeriod = (a?: StatisticsPeriod, b?: StatisticsPeriod) =>
  Boolean(a && b && a.from === b.from && a.to === b.to);

/**
 * Query string ("?..." atau ""). Periode tidak ditulis bila sama dengan `defaultPeriod`
 * (tanpa `defaultPeriod`, periode selalu ditulis — mis. tautan dari Ringkasan).
 */
export function buildStatisticsSearch(state: {
  period?: StatisticsPeriod;
  defaultPeriod?: StatisticsPeriod;
  page?: number;
  simulate?: string;
}) {
  const sp = new URLSearchParams();
  if (state.period && !isSamePeriod(state.period, state.defaultPeriod)) {
    sp.set(STATISTICS_PARAMS.from, state.period.from);
    sp.set(STATISTICS_PARAMS.to, state.period.to);
  }
  if (state.page && state.page > 1) sp.set(STATISTICS_PARAMS.page, String(state.page));
  if (state.simulate) sp.set(STATISTICS_PARAMS.simulate, state.simulate);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

/* ---------- Validasi periode ---------- */

export type PeriodErrors = Partial<Record<"from" | "to", string>>;

export const hasErrors = (errors: PeriodErrors) => Boolean(errors.from || errors.to);

/**
 * Pesan error per field. `range` (rentang data tersedia) opsional: di URL hanya format &
 * urutan yang diperiksa; di form, batas ketersediaan data ikut diperiksa.
 */
export function validateStatisticsPeriod(from: string, to: string, range?: StatisticsPeriod): PeriodErrors {
  const errors: PeriodErrors = {};
  if (!from) errors.from = "Tanggal mulai wajib diisi.";
  else if (!isIsoDate(from)) errors.from = "Tanggal mulai tidak valid.";
  if (!to) errors.to = "Tanggal selesai wajib diisi.";
  else if (!isIsoDate(to)) errors.to = "Tanggal selesai tidak valid.";
  if (hasErrors(errors)) return errors;

  if (from > to) return { to: "Tanggal selesai harus sama dengan atau setelah tanggal mulai." };
  if (range && from < range.from) errors.from = `Data tersedia mulai ${formatDateLong(range.from)}.`;
  if (range && to > range.to) errors.to = `Data tersedia sampai ${formatDateLong(range.to)}.`;
  if (!hasErrors(errors) && rangeLengthDays(from, to) > STATISTICS_MAX_RANGE_DAYS) {
    errors.to = `Periode maksimal ${STATISTICS_MAX_RANGE_DAYS} hari.`;
  }
  return errors;
}

/** Periode sebelumnya dengan panjang sama: 20–26 Okt → 13–19 Okt */
export function previousPeriodOf(period: StatisticsPeriod): StatisticsPeriod {
  const days = rangeLengthDays(period.from, period.to);
  return { from: addDays(period.from, -days), to: addDays(period.from, -1) };
}

/** Periode N hari yang berakhir pada `to` */
export const lastDays = (to: string, days: number): StatisticsPeriod => ({ from: addDays(to, -(days - 1)), to });

export const periodLengthDays = (p: StatisticsPeriod) => rangeLengthDays(p.from, p.to);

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

/**
 * Query route ekspor: periode AKTIF (dari URL, bukan draf form). `json` = laporan lengkap
 * untuk tampilan cetak/PDF; `simulate` diteruskan agar ?simulate=error ikut teruji.
 */
export function statisticsExportSearch(period: StatisticsPeriod, format: "csv" | "json", simulate?: string) {
  const sp = new URLSearchParams({ [STATISTICS_PARAMS.from]: period.from, [STATISTICS_PARAMS.to]: period.to, format });
  if (simulate) sp.set(STATISTICS_PARAMS.simulate, simulate);
  return `?${sp}`;
}

const csvCell = (value: string | number | null | undefined) => {
  if (value === null || value === undefined) return "";
  const text = String(value);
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
      ["Total kunjungan", kpis.visits.total, kpis.visits.previousTotal],
      ["Pengguna aktif (unik)", kpis.activeUsers.total, kpis.activeUsers.previousTotal],
      ["Total pencarian", kpis.searches.total, kpis.searches.previousTotal],
      ["Rating rata-rata", kpis.rating.average?.toFixed(2) ?? null, kpis.rating.previousAverage?.toFixed(2) ?? null],
      ["Jumlah ulasan", kpis.rating.reviewCount, null],
    ]),
    csvRows([
      ["Tanggal", "Kunjungan", "Pencarian"],
      ...overview.visitsDaily.map((d, i) => [d.date, d.value, overview.searchesDaily[i]?.value ?? null]),
    ]),
    csvRows([["Kategori", "Kunjungan"], ...overview.categories.map((c) => [c.name, c.visits])]),
    csvRows([["Rating", "Jumlah ulasan"], ...overview.ratings.map((r) => [`${r.stars} bintang`, r.count])]),
    csvRows([
      ["Peringkat", "Destinasi", "Kategori", "Kunjungan", "Pencarian", "Rating", "Ulasan"],
      ...ranking.map((r) => [
        r.rank,
        r.destination.name,
        r.category.name,
        r.visits,
        r.searches,
        r.rating.average?.toFixed(1) ?? null,
        r.rating.reviewCount,
      ]),
    ]),
  ];
  return `﻿${sections.join("\r\n\r\n")}\r\n`;
}
