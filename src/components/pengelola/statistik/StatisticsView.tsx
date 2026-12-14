import InfoBanner from "@/components/pengelola/shared/InfoBanner";
import MetricTile from "@/components/pengelola/shared/MetricTile";
import VisitorTrendCard from "@/components/pengelola/shared/VisitorTrendCard";
import { describePeriod, describePeriodNoYear, formatDateNoYear } from "@/lib/pengelola-statistics";
import type { ManagedDestination, PengelolaStatistics } from "@/types/pengelola";
import { formatDecimal1, formatNumber } from "@/utils/format";
import PeriodCard from "./PeriodCard";
import RatingTrendCard from "./RatingTrendCard";
import SearchTermsCard from "./SearchTermsCard";

/** Statistik destinasi: periode, 3 KPI, kunjungan harian, pencarian, tren rating. */
export default function StatisticsView({
  data,
  destination,
  invalidPeriod,
}: {
  data: PengelolaStatistics;
  destination: ManagedDestination;
  invalidPeriod?: boolean;
}) {
  const { period, kpis } = data;
  const periodLabel = describePeriod(period);

  return (
    <div className="space-y-5 sm:space-y-6">
      <PeriodCard
        destinationId={destination.id}
        period={period}
        availableRange={data.availableRange}
        invalidPeriod={invalidPeriod}
      />

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <li>
          <MetricTile
            label="Kunjungan"
            value={formatNumber(kpis.visits)}
            caption={`Jumlah MASUK · ${describePeriodNoYear(period)}`}
            icon="chart"
          />
        </li>
        <li>
          <MetricTile
            label="Pencarian populer"
            value={formatNumber(kpis.searches)}
            caption="Jumlah pencarian terkait destinasi"
            icon="search"
          />
        </li>
        <li>
          <MetricTile
            label="Tren rating"
            value={
              <>
                {formatDecimal1(kpis.rating.average)}{" "}
                <span className="text-base font-normal text-muted sm:text-lg">/ 5</span>
              </>
            }
            caption={`Kumulatif · ${formatNumber(kpis.rating.reviewCount)} ulasan hingga ${formatDateNoYear(period.to)}`}
            icon="star"
          />
        </li>
      </ul>

      <VisitorTrendCard
        id="pengunjung-harian-statistik"
        title="Pengunjung harian"
        description={`Kunjungan harian historis (jumlah MASUK), bukan pengunjung di dalam · ${periodLabel}`}
        daily={data.visitsDaily}
        total={kpis.visits}
      />

      <InfoBanner>
        Kunjungan adalah akumulasi masuk selama periode laporan. Pengunjung saat ini{" "}
        {formatNumber(data.currentVisitors)} orang tidak sama dengan total kunjungan.
      </InfoBanner>

      <SearchTermsCard
        terms={data.searchTerms}
        total={data.searchTotal}
        destinationName={destination.name}
        periodLabel={periodLabel}
      />

      <RatingTrendCard
        daily={data.ratingTrend}
        destinationName={destination.name}
        periodLabel={periodLabel}
      />

      <p className="text-sm leading-relaxed text-muted">
        Nilai rating merupakan rata-rata kumulatif pada akhir setiap hari. Rating terbaru{" "}
        {formatDecimal1(kpis.rating.average)}/5 dari {formatNumber(kpis.rating.reviewCount)} ulasan.
      </p>
    </div>
  );
}
