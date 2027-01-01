const TZ = "Asia/Jakarta";

const numberFmt = new Intl.NumberFormat("id-ID");
const percentFmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

function toDate(value: string): Date {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00+07:00`) : new Date(value);
}

export const wibDate = (value: string | Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(value));

export const formatNumber = (n: number) => numberFmt.format(n);

export const formatPercent = (n: number) => `${percentFmt.format(n)}%`;

const occupancyFmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

export const formatOccupancy = (percent: number) => `${occupancyFmt.format(percent)}%`;

export const formatPercentDecimal = (n: number) =>
  `${new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n)}%`;

export const formatDecimal1 = (n: number) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);

export const formatThousands = (digits: string) =>
  digits ? numberFmt.format(Number(digits)) : "";

export const formatRupiah = (n: number) => `Rp${numberFmt.format(n)}`;

export const formatDateLong = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });

export const formatDateShort = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });

export const formatDayMonth = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: TZ });

export const formatDayOfMonth = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { day: "numeric", timeZone: TZ });

export const formatDayLabel = (value: string) =>
  toDate(value).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", timeZone: TZ });

export const formatDateTimeWib = (value: string) => {
  const d = toDate(value);
  const time = d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
  return `${formatDateLong(value)}, ${time} WIB`;
};

export const formatTimeWib = (value: string) =>
  toDate(value).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: TZ });

export function formatRangeShort(start: string, end: string) {
  const s = toDate(start);
  const e = toDate(end);
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
  if (sameMonth) return `${formatDayOfMonth(start)}–${formatDateShort(end)}`;
  return `${formatDateShort(start)} – ${formatDateShort(end)}`;
}

export const formatRangeLong = (start: string, end: string) =>
  `${formatDateLong(start)} — ${formatDateLong(end)}`;

export function percentChange(current: number, previous?: number) {
  if (previous === undefined || previous === 0) return undefined;
  return ((current - previous) / previous) * 100;
}

export function niceCeil(max: number) {
  if (max <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(max));
  return Math.ceil(max / step) * step;
}

const fileSizeFmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

export function formatFileSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${fileSizeFmt.format(bytes / (1024 * 1024))} MB`;
  if (bytes >= 1024) return `${fileSizeFmt.format(bytes / 1024)} KB`;
  return `${bytes} B`;
}
