import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buildBusinessSearch } from "@/lib/admin-business-verification";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { buildStatisticsSearch } from "@/lib/admin-statistics";
import type { AdminSummary } from "@/types/admin";
import { formatDateShort, formatRangeLong, formatRangeShort, percentChange } from "@/utils/format";
import BusinessQueueCard from "./BusinessQueueCard";
import CategoryBars from "@/components/admin/charts/CategoryBars";
import DestinationReviewTable from "./DestinationReviewTable";
import DestinationStatusCard from "./DestinationStatusCard";
import { KpiGrid, type KpiCardProps } from "./KpiCard";
import PeriodToolbar from "./PeriodToolbar";
import TrendSection from "./TrendSection";

/**
 * Menyusun seluruh blok Ringkasan dari satu objek `AdminSummary`.
 * Murni presentasional: data datang lewat props (dari service di page.tsx).
 */
const pendingBusinessHref = `${ADMIN_ROUTES.businessVerification}${buildBusinessSearch({ query: { status: "PENDING" } })}`;
const businessReviewHref = (id: string) =>
  `${ADMIN_ROUTES.businessVerification}${buildBusinessSearch({ query: { status: "PENDING" }, reviewId: id })}`;

export default function SummaryView({ summary }: { summary: AdminSummary }) {
  const { period, destinations, pendingBusinesses, activeUsers, searches, visits } = summary;
  const rangeShort = formatRangeShort(period.start, period.end);
  const rangeLong = formatRangeLong(period.start, period.end);

  const kpis: KpiCardProps[] = [
    {
      label: "Total destinasi",
      value: destinations.total,
      caption: `${destinations.byStatus.DRAFT} DRAFT · ${destinations.byStatus.VERIFIED} VERIFIED · ${destinations.byStatus.PUBLISHED} PUBLISHED`,
      icon: "map",
      href: ADMIN_ROUTES.destinations,
    },
    {
      label: "Usaha menunggu",
      value: pendingBusinesses.total,
      caption: `PENDING · per ${formatDateShort(pendingBusinesses.asOf)}`,
      icon: "store",
      href: pendingBusinessHref,
      highlight: pendingBusinesses.total > 0,
    },
    {
      label: "Pengguna aktif",
      value: activeUsers.total,
      caption: `Unik · ${rangeShort}`,
      icon: "users",
      href: ADMIN_ROUTES.accounts,
      change: percentChange(activeUsers.total, activeUsers.previousTotal),
    },
    {
      label: "Total pencarian",
      value: searches.total,
      caption: rangeShort,
      icon: "search",
      // Periode Ringkasan ikut dibawa agar Statistik & KPI membuka periode yang sama
      href: `${ADMIN_ROUTES.statistics}${buildStatisticsSearch({ period: { from: period.start, to: period.end } })}`,
      change: percentChange(searches.total, searches.previousTotal),
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <PeriodToolbar periods={summary.availablePeriods} selectedId={period.id} updatedAt={summary.updatedAt} />

      <section aria-label="Indikator utama">
        <KpiGrid items={kpis} />
      </section>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">
        <DestinationStatusCard
          total={destinations.total}
          byStatus={destinations.byStatus}
          asOf={destinations.asOf}
          periodVisits={visits.total}
          manageHref={ADMIN_ROUTES.destinations}
        />
        <BusinessQueueCard
          pendingTotal={summary.businessQueue.pendingTotal}
          items={summary.businessQueue.items}
          queueHref={pendingBusinessHref}
          itemHref={businessReviewHref}
        />
      </div>

      <TrendSection
        id="kunjungan"
        title="Kunjungan per hari"
        description={`Jumlah masuk, bukan pengunjung di dalam · ${rangeLong}`}
        daily={visits.daily}
        total={visits.total}
        unit="kunjungan"
      />

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">
        <CategoryBars
          categories={summary.topCategories}
          description={`Kunjungan per kategori · ${rangeShort}`}
        />
        <TrendSection
          id="pencarian"
          title="Pencarian per hari"
          description={`Jumlah pencarian yang dikirim · ${rangeShort}`}
          daily={searches.daily}
          total={searches.total}
          unit="pencarian"
        />
      </div>

      <DestinationReviewTable
        total={summary.reviewQueue.total}
        draftCount={destinations.byStatus.DRAFT}
        verifiedCount={destinations.byStatus.VERIFIED}
        items={summary.reviewQueue.items}
        manageHref={ADMIN_ROUTES.destinations}
      />

      <aside className="flex gap-3 rounded-xl border border-slate-200 bg-white/60 p-4 text-xs leading-relaxed text-muted">
        <AdminIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <p>
          <strong className="font-semibold text-slate-600">Pengguna aktif</strong> adalah akun unik dengan aktivitas
          dalam periode. <strong className="font-semibold text-slate-600">Pencarian</strong> adalah jumlah permintaan
          pencarian, bukan pengguna unik. Semua metrik periode konsisten dengan Statistik &amp; KPI.
        </p>
      </aside>
    </div>
  );
}

