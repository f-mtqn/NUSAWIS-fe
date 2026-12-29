import { cache } from "react";
import { STATISTICS_PAGE_SIZE, STATISTICS_PERIODS, toPeriodDays } from "@/lib/admin-statistics";
import { apiGet, mapPool, orNull, slicePage, toOption } from "@/services/backend";
import type {
  AdminSummary,
  AdminSummaryQuery,
  DailyValue,
  DestinationRankingItem,
  DestinationRankingResult,
  DestinationReviewItem,
  ReportingPeriod,
  StatisticsOverview,
  StatisticsReport,
} from "@/types/admin";
import type { BackendCategory, BackendDailyCount, BackendKpi, BackendManagedDetail, BackendPage, BackendBusinessReview } from "@/types/backend";
import { addDays } from "@/lib/admin-audit-log";
import { MANAGED_DESTINATIONS, getUnpublishedPreview } from "./destinations";

const MAX_DAYS = 90;
const getKpi = cache((days: number) => apiGet<BackendKpi>("/dashboard/kpi", { days }));

const toDaily = (rows: BackendDailyCount[]): DailyValue[] => rows.map((r) => ({ date: r.date, value: r.count }));
const sum = (rows: BackendDailyCount[]) => rows.reduce((total, r) => total + r.count, 0);

/**
 * KPI N hari terakhir dan N hari sebelumnya. Backend hanya menghitung periode yang berakhir hari ini,
 * jadi pembanding diambil dari paruh awal 2N hari; kosong bila 2N melewati batas 90 hari.
 */
async function getKpiWithPrevious(days: number) {
  const [kpi, double] = await Promise.all([getKpi(days), days * 2 <= MAX_DAYS ? getKpi(days * 2) : null]);
  const before = (rows?: BackendDailyCount[]) => rows && sum(rows.slice(0, rows.length - days));
  return {
    kpi,
    previous: {
      visits: before(double?.visitors_per_day),
      pageViews: before(double?.views_per_day),
      searches: before(double?.admin?.searches_per_day),
    },
  };
}

async function publishedByCategory(kpi: BackendKpi) {
  const categories = await apiGet<BackendCategory[]>("/categories");
  const counts = kpi.admin?.published_by_category ?? {};
  return categories.map((c) => ({ ...toOption(c), count: counts[c.name] ?? 0 })).sort((a, b) => b.count - a.count);
}

const reportingPeriod = (days: number, end: string): ReportingPeriod => ({
  id: String(days),
  days,
  start: addDays(end, -(days - 1)),
  end,
});

/* ---------- Ringkasan ---------- */

const REVIEW_PREVIEW = 6;
const BUSINESS_PREVIEW = 5;

/** Hal yang masih kosong pada destinasi yang belum terbit. */
function reviewNote(d: BackendManagedDetail): string {
  const missing = [
    (d.lat === null || d.lng === null) && "koordinat",
    !d.description && "deskripsi",
    !d.open_hours && "jam buka",
    d.capacity === null && "kapasitas",
    d.price_min === null && d.price_max === null && "harga",
  ].filter(Boolean);
  if (missing.length > 0) return `Belum diisi: ${missing.join(", ")}`;
  return d.status === "VERIFIED" ? "Data lengkap, siap diterbitkan" : "Data lengkap, menunggu verifikasi";
}

export async function getAdminSummary({ periodId }: AdminSummaryQuery = {}): Promise<AdminSummary> {
  const days = toPeriodDays(periodId);
  const [{ kpi, previous }, preview, pending] = await Promise.all([
    getKpiWithPrevious(days),
    getUnpublishedPreview(REVIEW_PREVIEW),
    apiGet<BackendPage<BackendBusinessReview>>("/businesses", { status: "PENDING", per_page: BUSINESS_PREVIEW }),
  ]);
  const byStatus = { DRAFT: 0, VERIFIED: 0, PUBLISHED: 0, ...kpi.admin?.destinations_by_status };
  const searches = kpi.admin?.searches_per_day ?? [];
  const items = preview.map(
    (d): DestinationReviewItem => ({
      id: d.id,
      name: d.name,
      district: d.district.name,
      status: d.status === "VERIFIED" ? "VERIFIED" : "DRAFT",
      reviewNote: reviewNote(d),
      updatedAt: d.updated_at,
    })
  );
  return {
    period: reportingPeriod(days, kpi.end),
    availablePeriods: STATISTICS_PERIODS.map((n) => reportingPeriod(n, kpi.end)),
    updatedAt: new Date().toISOString(),
    destinations: { total: byStatus.DRAFT + byStatus.VERIFIED + byStatus.PUBLISHED, byStatus, asOf: kpi.end },
    pendingBusinesses: { total: pending.meta.total, asOf: kpi.end },
    pageViews: { total: sum(kpi.views_per_day), previousTotal: previous.pageViews },
    searches: { total: sum(searches), previousTotal: previous.searches, daily: toDaily(searches) },
    visits: { total: sum(kpi.visitors_per_day), previousTotal: previous.visits, daily: toDaily(kpi.visitors_per_day) },
    publishedByCategory: await publishedByCategory(kpi),
    reviewQueue: { total: byStatus.DRAFT + byStatus.VERIFIED, items },
    businessQueue: {
      pendingTotal: pending.meta.total,
      items: pending.data.map((b) => ({
        id: b.id,
        businessName: b.name,
        ownerName: b.owner.name,
        categoryName: b.category.name,
        submittedAt: b.created_at,
        status: b.status,
      })),
    },
  };
}

/* ---------- Statistik & KPI ---------- */

export async function getStatistics(days: number): Promise<StatisticsOverview> {
  const { kpi, previous } = await getKpiWithPrevious(days);
  const searches = kpi.admin?.searches_per_day ?? [];
  return {
    period: { from: kpi.start, to: kpi.end },
    days,
    previousPeriod:
      previous.visits === undefined ? undefined : { from: addDays(kpi.start, -days), to: addDays(kpi.start, -1) },
    updatedAt: new Date().toISOString(),
    kpis: {
      visits: { total: sum(kpi.visitors_per_day), previousTotal: previous.visits },
      pageViews: { total: sum(kpi.views_per_day), previousTotal: previous.pageViews },
      searches: { total: sum(searches), previousTotal: previous.searches },
      rating: { average: kpi.ratings.average, reviewCount: kpi.ratings.total, newInPeriod: kpi.ratings.new_in_period },
    },
    visitsDaily: toDaily(kpi.visitors_per_day),
    searchesDaily: toDaily(searches),
    categories: await publishedByCategory(kpi),
    topKeywords: kpi.admin?.top_keywords ?? [],
  };
}

/** Peringkat backend hanya berisi nama & jumlah kunjungan halaman; kategori dan rating dari detailnya. */
async function getFullRanking(days: number): Promise<DestinationRankingItem[]> {
  const { top_destinations } = await getKpi(days);
  return mapPool(
    top_destinations.map((d, i) => ({ ...d, rank: i + 1 })),
    async ({ id, name, views, rank }) => {
      const detail = await orNull(apiGet<BackendManagedDetail>(`${MANAGED_DESTINATIONS}/${id}`));
      return {
        rank,
        destination: { id, name },
        category: detail ? toOption(detail.category) : { id: "", name: "—" },
        pageViews: views,
        rating: { average: detail?.avg_rating ?? null, reviewCount: detail?.rating_count ?? 0 },
      };
    }
  );
}

export async function getDestinationRanking(days: number, page = 1): Promise<DestinationRankingResult> {
  return slicePage(await getFullRanking(days), page, STATISTICS_PAGE_SIZE);
}

export async function getStatisticsReport(days: number): Promise<StatisticsReport> {
  const [overview, ranking] = await Promise.all([getStatistics(days), getFullRanking(days)]);
  return { overview, ranking };
}
