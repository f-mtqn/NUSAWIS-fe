import { Card } from "@/components/ui/Card";
import CrowdLevelBadge from "@/components/pengelola/shared/CrowdLevelBadge";
import CrowdLegend from "@/components/pengelola/shared/CrowdLegend";
import type { CrowdSnapshot } from "@/types/pengelola";
import { formatDateTimeWib, formatNumber } from "@/utils/format";

/** Kartu keramaian saat ini: jumlah, badge, progres kapasitas, dan legenda. */
export default function CrowdStatusCard({ crowd }: { crowd: CrowdSnapshot }) {
  return (
    <Card className="flex h-full flex-col rounded-2xl p-4 sm:p-5">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Keramaian saat ini</h2>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-ink tabular-nums sm:text-4xl">
        {formatNumber(crowd.current)}{" "}
        <span className="text-xl font-normal text-muted sm:text-2xl">
          {crowd.capacity === null ? "orang" : `/ ${formatNumber(crowd.capacity)}`}
        </span>
      </p>

      {crowd.capacity === null || crowd.percent === null ? (
        <p className="mt-3 text-sm text-warning">
          Kapasitas destinasi belum diisi, jadi tingkat keramaian tidak dihitung. Minta Admin mengisinya.
        </p>
      ) : (
        <>
          {crowd.level && (
            <div className="mt-3">
              <CrowdLevelBadge level={crowd.level} />
            </div>
          )}

          <p className="mt-3 text-sm text-ink">
            {crowd.percent}% kapasitas terisi · {formatNumber(Math.max(0, crowd.capacity - crowd.current))} tempat tersedia
          </p>

          <div
            role="progressbar"
            aria-label="Kapasitas terisi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, crowd.percent)}
            aria-valuetext={`${crowd.percent}% kapasitas terisi`}
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
              style={{ width: `${Math.min(100, crowd.percent)}%` }}
            />
          </div>
        </>
      )}

      <p className="mt-3 text-xs text-muted">
        {crowd.updatedAt ? `Diperbarui ${formatDateTimeWib(crowd.updatedAt)}` : "Belum ada pencatatan hari ini."}
      </p>

      <div className="mt-auto border-t border-slate-100 pt-4">
        <h3 className="sr-only">Legenda tingkat keramaian</h3>
        <CrowdLegend />
      </div>
    </Card>
  );
}
