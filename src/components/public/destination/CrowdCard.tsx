import CrowdBadge from "@/components/public/CrowdBadge";
import { formatRelativeTime } from "@/lib/public-routes";
import type { CrowdLevel, DestinationCrowdSnapshot } from "@/types/public";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";

const BAR_TONE: Record<CrowdLevel, string> = {
  SEPI: "bg-success",
  SEDANG: "bg-warning",
  RAMAI: "bg-danger",
};

/** Kartu tingkat keramaian: badge, jumlah pengunjung, kapasitas, kesegaran data. */
export default function CrowdCard({
  crowd,
  generatedAt,
}: {
  crowd?: DestinationCrowdSnapshot;
  generatedAt: string;
}) {
  return (
    <section
      aria-labelledby="keramaian-destinasi"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <h2 id="keramaian-destinasi" className="text-lg font-semibold tracking-tight text-ink">
        Tingkat keramaian
      </h2>

      {crowd ? (
        <div className="mt-3">
          <CrowdBadge level={crowd.level} className="px-3 py-1" />

          <p className="mt-4 text-3xl font-semibold tracking-tight text-ink">
            {formatNumber(crowd.visitorCount)}
            <span className="ml-2 text-base font-normal text-muted"> pengunjung</span>
          </p>
          <p className="mt-1 text-sm text-muted">Kapasitas: {formatNumber(crowd.capacity)} pengunjung</p>

          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"
            role="img"
            aria-label={`${Math.round((crowd.visitorCount / crowd.capacity) * 100)}% dari kapasitas terisi`}
          >
            <div
              className={cn("h-full rounded-full", BAR_TONE[crowd.level])}
              style={{ width: `${Math.min(100, Math.round((crowd.visitorCount / crowd.capacity) * 100))}%` }}
            />
          </div>

          <p className="mt-2.5 text-xs text-muted">
            Diperbarui{" "}
            <time dateTime={crowd.updatedAt}>{formatRelativeTime(crowd.updatedAt, generatedAt)}</time>
          </p>
        </div>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-surface px-4 py-6 text-center">
          <p className="text-sm font-medium text-ink">Data keramaian belum tersedia</p>
          <p className="mt-1 text-sm text-muted">Status tampil setelah pengelola memperbarui jumlah pengunjung.</p>
        </div>
      )}
    </section>
  );
}
