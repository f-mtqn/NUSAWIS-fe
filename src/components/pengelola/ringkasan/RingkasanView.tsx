import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import CrowdLevelBadge from "@/components/pengelola/shared/CrowdLevelBadge";
import InfoBanner from "@/components/ui/InfoBanner";
import MetricTile from "@/components/ui/MetricTile";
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
  const { destination, visits, today, pending } = data;
  const { crowd, rating } = destination;
  const visitorsHref = pengelolaHref(PENGELOLA_ROUTES.visitors, { destinationId: destination.id });
  const verificationHref = `${PENGELOLA_ROUTES.verification}?status=pending`;

  return (
    <div className="space-y-5 sm:space-y-6">
      <p className="text-xs text-muted sm:text-sm">
        {crowd.updatedAt ? `Pencatatan terakhir ${formatDateTimeWib(crowd.updatedAt)}` : "Belum ada pencatatan hari ini."}
      </p>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <li>
          <MetricTile
            label="Pengunjung saat ini"
            value={formatNumber(crowd.current)}
            caption="Orang di dalam destinasi"
            icon="users"
          />
        </li>
        <li>
          <MetricTile
            label="Kapasitas"
            value={crowd.capacity === null ? "—" : formatNumber(crowd.capacity)}
            caption={crowd.capacity === null ? "Belum diisi. Hubungi Admin." : "Pengunjung"}
            icon="map"
          />
        </li>
        <li>
          <MetricTile
            label="Tingkat keramaian"
            value={crowd.percent === null ? "—" : `${crowd.percent}%`}
            caption={
              crowd.capacity === null
                ? "Dihitung setelah kapasitas diisi"
                : `${formatNumber(crowd.current)} dari ${formatNumber(crowd.capacity)} pengunjung`
            }
            icon="chart"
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

      {crowd.level && (
        <div>
          <CrowdLevelBadge level={crowd.level} />
        </div>
      )}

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
            {formatDateLong(today)} · {crowd.updatedAt ? `${formatTimeWib(crowd.updatedAt)} WIB` : "—"}
          </p>
          <p className="mt-3 text-sm text-ink">
            {formatNumber(crowd.entries)} kunjungan masuk · {formatNumber(crowd.exits)} pengunjung keluar
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {formatNumber(crowd.current)} pengunjung masih di dalam. Kunjungan masuk adalah akumulasi hari ini, bukan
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
          {pending.oldest ? (
            <>
              <p className="mt-3 text-sm font-medium text-ink">
                {pending.oldest.businessName}
                <span className="font-normal text-muted"> · {pending.oldest.category}</span>
              </p>
              <p className="mt-2 text-xs text-muted sm:text-sm">
                Paling lama menunggu, diajukan {formatDateLong(pending.oldest.submittedAt)}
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
        Data pengunjung hanya untuk {destination.name}; pengajuan usaha mencakup seluruh Kabupaten ABC. Gunakan pemilih destinasi untuk berpindah ke destinasi lain yang
        ditugaskan.
      </InfoBanner>
    </div>
  );
}
