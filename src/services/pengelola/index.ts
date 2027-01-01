import { io } from "next/cache";
import { BUSINESS_PAGE_SIZE } from "@/lib/admin-business-verification";
import { describeWeek, toOpenHoursPayload, toSchedule } from "@/lib/opening-hours";
import { addDays, lastDays, statisticsRange } from "@/lib/pengelola-statistics";
import { getBusinessReviewPage } from "@/services/admin";
import { apiGet, apiSend, getAllPages, orNull } from "@/services/backend";
import { changedFields, sameSchedule } from "@/services/destination-changes";
import type { BusinessStatusFilter, StatisticsPeriod } from "@/types/admin";
import type {
  BackendBusinessReview,
  BackendCrowdNow,
  BackendKpi,
  BackendManagedDetail,
  BackendManagedItem,
  BackendNamed,
  BackendPage,
  BackendPhoto,
  BackendVisitorLog,
  BackendVisitorStats,
} from "@/types/backend";
import type {
  AssignedDestination,
  CrowdSnapshot,
  DestinationInfo,
  DestinationInfoInput,
  ManagedDestination,
  PengelolaStatistics,
  RingkasanData,
  VisitorDayLog,
  VisitorEntryInput,
  VisitorEntryType,
  VisitorLogEntry,
} from "@/types/pengelola";
import { wibDate } from "@/utils/format";

const DESTINATIONS = "/dashboard/destinations";
const managed = (id: string) => `${DESTINATIONS}/${encodeURIComponent(id)}`;
const destination = (id: string) => `/destinations/${encodeURIComponent(id)}`;

/* ---------- Destinasi tugas ---------- */

const toCrowd = (c: BackendCrowdNow): CrowdSnapshot => ({
  current: c.current_visitors,
  entries: c.today_in,
  exits: c.today_out,
  capacity: c.capacity,
  percent: c.ratio === null ? null : Math.round(c.ratio * 10_000) / 100,
  level: c.level,
  updatedAt: c.updated_at,
});

const toManaged = (d: BackendManagedDetail): ManagedDestination => ({
  id: d.id,
  name: d.name,
  category: d.category.name,
  district: d.district.name,
  address: d.address,
  rating: { average: d.rating_count ? d.avg_rating : null, reviewCount: d.rating_count ?? 0 },
  crowd: toCrowd(d.crowd_today),
});

export interface PengelolaContext {
  destinations: AssignedDestination[];
  destination: ManagedDestination | null;
}

export async function getPengelolaContext(requestedId?: string): Promise<PengelolaContext> {
  const rows = await getAllPages<BackendManagedItem>(DESTINATIONS);
  const destinations = rows.map(({ id, name }) => ({ id, name }));
  const selected = destinations.find((d) => d.id === requestedId) ?? destinations[0];
  if (!selected) return { destinations, destination: null };
  return { destinations, destination: toManaged(await apiGet<BackendManagedDetail>(managed(selected.id))) };
}

/* ---------- Kunjungan per hari ---------- */

const STATS_MAX_DAYS = 31;

async function getDailyVisits(id: string, period: StatisticsPeriod) {
  const parts: StatisticsPeriod[] = [];
  for (let from = period.from; from <= period.to; from = addDays(from, STATS_MAX_DAYS)) {
    const end = addDays(from, STATS_MAX_DAYS - 1);
    parts.push({ from, to: end < period.to ? end : period.to });
  }
  const stats = await Promise.all(
    parts.map(({ from, to }) => apiGet<BackendVisitorStats>(`${destination(id)}/visitor-stats`, { start: from, end: to }))
  );
  return {
    daily: stats.flatMap((s) => s.days.map((d) => ({ date: d.date, value: d.total_in }))),
    total: stats.reduce((sum, s) => sum + s.total_in, 0),
  };
}

/* ---------- Ringkasan ---------- */

export async function getRingkasan(current: ManagedDestination): Promise<RingkasanData> {
  await io();
  const today = wibDate(new Date());
  const period = lastDays(today, 7);
  const [visits, pending] = await Promise.all([
    getDailyVisits(current.id, period),
    apiGet<BackendPage<BackendBusinessReview>>("/businesses", { status: "PENDING", per_page: 1 }),
  ]);
  const oldest = pending.data[0];
  return {
    destination: current,
    today,
    visits: { period, ...visits },
    pending: {
      total: pending.meta.total,
      oldest: oldest && { businessName: oldest.name, category: oldest.category.name, submittedAt: oldest.created_at },
    },
  };
}

/* ---------- Input Pengunjung ---------- */

const ENTRY_TYPES: Record<BackendVisitorLog["type"], VisitorEntryType> = { IN: "MASUK", OUT: "KELUAR" };

export async function getVisitorDayLog(destinationId: string): Promise<VisitorDayLog> {
  await io();
  const date = wibDate(new Date());
  const rows = await getAllPages<BackendVisitorLog>(`${destination(destinationId)}/visitor-logs`, { date });
  return {
    date,
    entries: rows.map((r, i) => ({
      id: `${r.recorded_at}-${rows.length - i}`,
      at: r.recorded_at,
      type: ENTRY_TYPES[r.type],
      count: r.count,
      recorder: r.recorded_by?.name ?? "Akun dihapus",
    })),
  };
}

export async function recordVisitorEntry(
  input: VisitorEntryInput,
  recorder: string
): Promise<{ entry: VisitorLogEntry; crowd: CrowdSnapshot }> {
  const res = await apiSend<{ recorded_at: string; count: number; crowd: BackendCrowdNow }>(
    `${destination(input.destinationId)}/visitor-logs`,
    "POST",
    { type: input.type === "MASUK" ? "IN" : "OUT", count: input.count }
  );
  return {
    entry: { id: res.recorded_at, at: res.recorded_at, type: input.type, count: res.count, recorder },
    crowd: toCrowd(res.crowd),
  };
}

/* ---------- Update Info Wisata ---------- */

export async function getDestinationInfo(id: string): Promise<DestinationInfo | null> {
  const d = await orNull(apiGet<BackendManagedDetail>(managed(id)));
  if (!d) return null;
  const [photos, facilities] = await Promise.all([
    apiGet<BackendPhoto[]>(`${destination(id)}/photos`),
    apiGet<BackendNamed[]>("/facilities"),
  ]);
  const schedule = toSchedule(d.open_hours);
  const names = new Set([...facilities.map((f) => f.name), ...(d.facilities ?? [])]);
  return {
    ...toManaged(d),
    description: d.description ?? "",
    operatingDays: schedule?.days ?? [],
    hours: schedule && { open: schedule.open, close: schedule.close },
    variedHours: schedule?.varied ? describeWeek(d.open_hours) : undefined,
    contact: d.contact ?? "",
    price: { min: d.price_min, max: d.price_max },
    facilityOptions: [...names].sort((a, b) => a.localeCompare(b, "id")).map((name) => ({ id: name, name })),
    facilityIds: d.facilities ?? [],
    photos: photos.map((p) => ({ id: String(p.id), url: p.url, caption: p.caption ?? "" })),
    savedAt: d.updated_at,
  };
}

export async function saveDestinationInfo(input: DestinationInfoInput): Promise<{ savedAt: string }> {
  const current = await apiGet<BackendManagedDetail>(managed(input.destinationId));
  const { operatingDays: days, hours } = input;
  const payload: Record<string, unknown> = {
    description: input.description || null,
    contact: input.contact || null,
    price_min: input.price.min,
    price_max: input.price.max,
    facilities: input.facilityIds,
  };
  if (!sameSchedule(current.open_hours, days, hours)) {
    payload.open_hours = days.length > 0 ? toOpenHoursPayload(days, hours) : null;
  }
  const changes = changedFields(current, payload);
  if (Object.keys(changes).length === 0) return { savedAt: current.updated_at };
  const saved = await apiSend<BackendManagedDetail>(destination(input.destinationId), "PATCH", changes);
  return { savedAt: saved.updated_at };
}

/* ---------- Verifikasi Usaha ---------- */

export const getBusinessSubmissions = (status: BusinessStatusFilter, page: number) =>
  getBusinessReviewPage(status, page, BUSINESS_PAGE_SIZE);

export type BusinessReviewPage = Awaited<ReturnType<typeof getBusinessSubmissions>>;

/* ---------- Statistik ---------- */

const TOP_DESTINATIONS = 10;

export async function getPengelolaStatistics(id: string, period?: StatisticsPeriod): Promise<PengelolaStatistics> {
  await io();
  const today = wibDate(new Date());
  const active = period ?? lastDays(today, 7);
  const [visits, kpi] = await Promise.all([
    getDailyVisits(id, active),
    apiGet<BackendKpi>("/dashboard/kpi", { days: 30 }),
  ]);
  const top = kpi.top_destinations;
  return {
    period: active,
    availableRange: statisticsRange(today),
    visits: visits.total,
    visitsDaily: visits.daily,
    pageViews: top.find((d) => d.id === id)?.views ?? (top.length < TOP_DESTINATIONS ? 0 : null),
  };
}
