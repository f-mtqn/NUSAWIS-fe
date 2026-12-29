import InfoBanner from "@/components/ui/InfoBanner";
import MetricTile from "@/components/ui/MetricTile";
import VisitorTrendCard from "@/components/pengelola/shared/VisitorTrendCard";
import { describePeriod, describePeriodNoYear } from "@/lib/pengelola-statistics";
import type { ManagedDestination, PengelolaStatistics } from "@/types/pengelola";
import { formatDecimal1, formatNumber } from "@/utils/format";
import PeriodCard from "./PeriodCard";

/**
 * Statistik destinasi: periode, 3 KPI, dan kunjungan harian. Kata kunci pencarian dan tren
 * rating harian per destinasi belum disediakan backend (SearchTermsCard, RatingTrendCard).
 */
export default function StatisticsView({
  data,
  destination,
  invalidPeriod,
}: {
  data: PengelolaStatistics;
  destination: ManagedDestination;
  invalidPeriod?: boolean;
}) {
  const { period } = data;
  const { rating, crowd } = destination;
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
            value={formatNumber(data.visits)}
            caption={`Jumlah MASUK · ${describePeriodNoYear(period)}`}
            icon="chart"
          />
        </li>
        <li>
          <MetricTile
            label="Halaman destinasi dilihat"
            value={data.pageViews === null ? "—" : formatNumber(data.pageViews)}
            caption={
              data.pageViews === null ? "Hanya tersedia untuk 10 destinasi teratas Anda" : "Situs publik · 30 hari terakhir"
            }
            icon="eye"
          />
        </li>
        <li>
          <MetricTile
            label="Rating rata-rata"
            value={
              <>
                {rating.average === null ? "—" : formatDecimal1(rating.average)}{" "}
                <span className="text-base font-normal text-muted sm:text-lg">/ 5</span>
              </>
            }
            caption={`${formatNumber(rating.reviewCount)} ulasan · Kumulatif`}
            icon="star"
          />
        </li>
      </ul>

      <VisitorTrendCard
        id="pengunjung-harian-statistik"
        title="Pengunjung harian"
        description={`Kunjungan harian historis (jumlah MASUK), bukan pengunjung di dalam · ${periodLabel}`}
        daily={data.visitsDaily}
        total={data.visits}
      />

      <InfoBanner>
        Kunjungan adalah akumulasi masuk selama periode laporan. Pengunjung saat ini{" "}
        {formatNumber(crowd.current)} orang tidak sama dengan total kunjungan.
      </InfoBanner>
    </div>
  );
}
