export const DAY_KEYS = ["senin", "selasa", "rabu", "kamis", "jumat", "sabtu", "minggu"] as const;
const EVERY_DAY_KEYS = ["setiap_hari", "setiap hari", "setiaphari", "harian"];
const CLOSED_VALUES = ["tutup", "libur", "closed"];
const RANGE = /^\s*(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})\s*$/;

export interface HoursRange {
  open: string;
  close: string;
}

export type WeekHours = (HoursRange | "closed" | null)[];

const pad = (hour: string, minute: string) => `${hour.padStart(2, "0")}:${minute}`;

function readValue(value: unknown): HoursRange | "closed" | null {
  if (typeof value === "string") {
    if (CLOSED_VALUES.includes(value.trim().toLowerCase())) return "closed";
    const match = RANGE.exec(value);
    return match ? { open: pad(match[1], match[2]), close: pad(match[3], match[4]) } : null;
  }
  if (value && typeof value === "object") {
    const v = value as Record<string, unknown>;
    const open = v.buka ?? v.open;
    const close = v.tutup ?? v.close;
    return typeof open === "string" && typeof close === "string" ? readValue(`${open}-${close}`) : null;
  }
  return null;
}

function daysOf(rawKey: string): { days: number[]; specific: boolean } | null {
  const key = rawKey.trim().toLowerCase().replace(/['’]/g, "");
  if (EVERY_DAY_KEYS.includes(key)) return { days: DAY_KEYS.map((_, i) => i), specific: false };
  const index = (name: string) => DAY_KEYS.indexOf(name.trim() as (typeof DAY_KEYS)[number]);
  if (index(key) >= 0) return { days: [index(key)], specific: true };
  const [first, last] = key.split("-").map(index);
  if (first === undefined || last === undefined || first < 0 || last < 0) return null;
  const span = (last - first + 7) % 7;
  return { days: Array.from({ length: span + 1 }, (_, i) => (first + i) % 7), specific: false };
}

export function parseWeekHours(openHours?: Record<string, unknown> | null): WeekHours | null {
  const week: WeekHours = DAY_KEYS.map(() => null);
  const entries = Object.entries(openHours ?? {})
    .map(([key, value]) => ({ target: daysOf(key), hours: readValue(value) }))
    .filter((e) => e.target && e.hours)
    .sort((a, b) => Number(a.target!.specific) - Number(b.target!.specific));
  for (const { target, hours } of entries) for (const day of target!.days) week[day] = hours;
  return week.some(Boolean) ? week : null;
}

const isOpen = (hours: WeekHours[number]): hours is HoursRange => hours !== null && hours !== "closed";
const sameHours = (a: WeekHours[number], b: WeekHours[number]) =>
  isOpen(a) && isOpen(b) ? a.open === b.open && a.close === b.close : a === b;

function groupWeek(week: WeekHours) {
  const groups: { from: number; to: number; hours: WeekHours[number] }[] = [];
  week.forEach((hours, day) => {
    const last = groups[groups.length - 1];
    if (last && sameHours(last.hours, hours)) last.to = day;
    else groups.push({ from: day, to: day, hours });
  });
  return groups;
}

export interface OpeningSchedule extends HoursRange {
  days: number[];
  varied: boolean;
}

export function toSchedule(openHours?: Record<string, unknown> | null): OpeningSchedule | null {
  const week = parseWeekHours(openHours);
  const days = week ? DAY_KEYS.map((_, i) => i).filter((i) => isOpen(week[i])) : [];
  if (!week || days.length === 0) return null;
  const first = week[days[0]] as HoursRange;
  return { ...first, days, varied: days.some((i) => !sameHours(week[i], first)) };
}

export function toOpenHoursPayload(days: number[], { open, close }: HoursRange): Record<string, string> {
  const week: WeekHours = DAY_KEYS.map((_, i) => (days.includes(i) ? { open, close } : "closed"));
  const groups = groupWeek(week);
  if (groups.length === 1) return { setiap_hari: isOpen(groups[0].hours) ? `${open}-${close}` : "tutup" };
  return Object.fromEntries(
    groups.map(({ from, to, hours }) => [
      from === to ? DAY_KEYS[from] : `${DAY_KEYS[from]}-${DAY_KEYS[to]}`,
      isOpen(hours) ? `${hours.open}-${hours.close}` : "tutup",
    ])
  );
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function formatDays(days: number[]): string {
  if (days.length === 7) return "Setiap hari";
  const runs: number[][] = [];
  for (const day of [...days].sort((a, b) => a - b)) {
    const last = runs[runs.length - 1];
    if (last && last[last.length - 1] === day - 1) last.push(day);
    else runs.push([day]);
  }
  return runs
    .map((run) => {
      const first = capitalize(DAY_KEYS[run[0]]);
      return run.length === 1 ? first : `${first}–${capitalize(DAY_KEYS[run[run.length - 1]])}`;
    })
    .join(", ");
}

export function describeWeek(openHours?: Record<string, unknown> | null): string {
  const week = parseWeekHours(openHours);
  if (!week) return "";
  return groupWeek(week)
    .filter((g) => isOpen(g.hours))
    .map(({ from, to, hours }) => {
      const { open, close } = hours as HoursRange;
      const label = formatDays(Array.from({ length: to - from + 1 }, (_, i) => from + i));
      return `${label} ${open.replace(":", ".")}–${close.replace(":", ".")}`;
    })
    .join(" · ");
}
