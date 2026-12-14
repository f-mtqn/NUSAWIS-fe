import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import BusinessStatusBadge from "@/components/pengelola/shared/BusinessStatusBadge";
import CrowdLevelBadge from "@/components/pengelola/shared/CrowdLevelBadge";
import InfoBanner from "@/components/pengelola/shared/InfoBanner";
import MetricTile from "@/components/pengelola/shared/MetricTile";
import VisitorTrendCard from "@/components/pengelola/shared/VisitorTrendCard";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { pengelolaHref } from "@/lib/pengelola";
import { describePeriod } from "@/lib/pengelola-statistics";
import type { RingkasanData } from "@/types/pengelola";
import {
  formatDateLong,
  formatDateTimeWib,
  formatDecimal1,
  formatNumber,
  formatTimeWib,
} from "@/utils/format";

/** Ringkasan operasional destinasi yang ditugaskan kepada pengelola. */
export default function RingkasanView({ data }: { data: RingkasanData }) {
  const { destination, metrics, visits, today, pending } = data;
  const visitorsHref = pengelolaHref(PENGELOLA_ROUTES.visitors, { destinationId: destination.id });
  const verificationHref = `${pengelolaHref(PENGELOLA_ROUTES.verification, {
    destinationId: destination.id,
  })}&status=pending`.replace("?&", "?");

  return (
    <div className="space-y-5 sm:space-y-6">
      <p className="text-xs text-muted sm:text-sm">
        {data.updatedAt ? `Diperbarui ${formatDateTimeWib(data.updatedAt)}` : "Belum ada pembaruan hari ini."}
      </p>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <li>
          <MetricTile
            label="Pengunjung saat ini"
            value={formatNumber(metrics.current)}
            caption="Orang di dalam destinasi"
            icon="users"
          />
        </li>
        <li>
          <MetricTile
            label="Kapasitas"
            value={formatNumber(metrics.capacity)}
            caption="Pengunjung"
            icon="map"
          />
        </li>
        <li>
          <MetricTile
            label="Tingkat keramaian"
            value={`${metrics.percent}%`}
            caption={`${formatNumber(metrics.current)} dari ${formatNumber(metrics.capacity)} pengunjung`}
            icon="chart"
          />
        </li>
        <li>
          <MetricTile
            label="Rating rata-rata"
            value={
              <>
                {formatDecimal1(metrics.rating.average)}{" "}
                <span className="text-base font-normal text-muted sm:text-lg">/ 5</span>
              </>
            }
            caption={`${formatNumber(metrics.rating.reviewCount)} ulasan · Kumulatif`}
            icon="star"
          />
        </li>
      </ul>

      <div>
        <CrowdLevelBadge level={metrics.level} />
      </div>

      <VisitorTrendCard
        id="pengunjung-harian"
        title="Pengunjung harian"
        description={`Kunjungan harian historis (jumlah MASUK), bukan pengunjung di dalam · ${describePeriod(visits.period)}`}
        daily={visits.daily}
        total={visits.total}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col rounded-2xl p-4 sm:p-5">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Operasional hari ini</h2>
          <p className="mt-3 text-sm font-semibold text-ink">
            {formatDateLong(today.date)} · {today.updatedAt ? `${formatTimeWib(today.updatedAt)} WIB` : "—"}
          </p>
          <p className="mt-3 text-sm text-ink">
            {formatNumber(today.entries)} kunjungan masuk · {formatNumber(today.exits)} pengunjung keluar
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {formatNumber(today.inside)} pengunjung masih di dalam. Kunjungan masuk adalah akumulasi hari ini, bukan
            jumlah saat ini.
          </p>
          <Link href={visitorsHref} className={buttonClasses({ className: "mt-5 self-start" })}>
            Input Pengunjung
          </Link>
        </Card>

        <Card className="flex flex-col rounded-2xl p-4 sm:p-5">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Perlu ditinjau</h2>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-ink tabular-nums">
            {formatNumber(pending.total)} pengajuan
          </p>
          {pending.latest ? (
            <>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
                {pending.latest.businessName}
                <span aria-hidden="true" className="text-muted">
                  ·
                </span>
                <BusinessStatusBadge status={pending.latest.status} />
              </p>
              <p className="mt-2 text-xs text-muted sm:text-sm">
                Terkait {destination.name} · {formatDateLong(pending.latest.submittedAt)}
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted">Tidak ada pengajuan yang menunggu tinjauan saat ini.</p>
          )}
          <Link href={verificationHref} className={buttonClasses({ className: "mt-5 self-start" })}>
            Verifikasi Usaha
          </Link>
        </Card>
      </div>

      <InfoBanner>
        Data hanya untuk {destination.name}. Gunakan pemilih destinasi untuk berpindah ke destinasi lain yang
        ditugaskan.
      </InfoBanner>
    </div>
  );
}
