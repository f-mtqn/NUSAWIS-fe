/** Helper format untuk locale Indonesia. Zona waktu tetap WIB agar SSR & klien konsisten. */

const TZ = "Asia/Jakarta";

const numberFmt = new Intl.NumberFormat("id-ID");
const percentFmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** Tanggal "YYYY-MM-DD" diparse sebagai tengah hari WIB supaya tidak bergeser hari. */
function toDate(value: string): Date {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00+07:00`) : new Date(value);
}

/** Tanggal WIB "YYYY-MM-DD" dari waktu apa pun */
export const wibDate = (value: string | Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(value));

export const formatNumber = (n: number) => numberFmt.format(n);

export const formatPercent = (n: number) => `${percentFmt.format(n)}%`;

/** 43.75 → "43,8%" */
export const formatPercentDecimal = (n: number) =>
  `${new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n)}%`;

/** 4.6 → "4,6" */
export const formatDecimal1 = (n: number) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);

/** "15000" → "15.000" (digit saja; kosong tetap kosong) */
export const formatThousands = (digits: string) =>
  digits ? numberFmt.format(Number(digits)) : "";

/** Rp15.000 */
export const formatRupiah = (n: number) => `Rp${numberFmt.format(n)}`;

/** 26 Oktober 2026 */
export const formatDateLong = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });

/** 26 Okt 2026 */
export const formatDateShort = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });

/** 26 Okt */
export const formatDayMonth = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: TZ });

/** 26 */
export const formatDayOfMonth = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { day: "numeric", timeZone: TZ });

/** Sen, 26 Okt */
export const formatDayLabel = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", timeZone: TZ });

/** 26 Oktober 2026, 10.30 WIB */
export const formatDateTimeWib = (value: string) => {
  const d = toDate(value);
  const time = d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
  return `${formatDateLong(value)}, ${time} WIB`;
};

/** 10.15 (jam WIB, tanpa akhiran) */
export const formatTimeWib = (value: string) =>
  toDate(value).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: TZ });

/** 20–26 Okt 2026 (ringkas bila bulan & tahun sama) */
export function formatRangeShort(start: string, end: string) {
  const s = toDate(start);
  const e = toDate(end);
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
  if (sameMonth) return `${formatDayOfMonth(start)}–${formatDateShort(end)}`;
  return `${formatDateShort(start)} – ${formatDateShort(end)}`;
}

/** 20 Oktober 2026 — 26 Oktober 2026 */
export const formatRangeLong = (start: string, end: string) =>
  `${formatDateLong(start)} — ${formatDateLong(end)}`;

/** Persentase perubahan; undefined bila pembanding tidak ada / nol. */
export function percentChange(current: number, previous?: number) {
  if (previous === undefined || previous === 0) return undefined;
  return ((current - previous) / previous) * 100;
}

/** Batas atas sumbu yang "bulat": 2.600 → 3.000, 5.400 → 6.000, 1.800 → 2.000 */
export function niceCeil(max: number) {
  if (max <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(max));
  return Math.ceil(max / step) * step;
}

const fileSizeFmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

/** 1468006 → "1,4 MB" */
export function formatFileSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${fileSizeFmt.format(bytes / (1024 * 1024))} MB`;
  if (bytes >= 1024) return `${fileSizeFmt.format(bytes / 1024)} KB`;
  return `${bytes} B`;
}
