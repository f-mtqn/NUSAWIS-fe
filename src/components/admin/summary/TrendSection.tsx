import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { DailyValue } from "@/types/admin";
import { formatDayLabel, formatDayOfMonth, formatNumber } from "@/utils/format";
import TrendChart from "@/components/admin/charts/TrendChart";

/** Kartu grafik harian (dipakai untuk Kunjungan & Pencarian per hari). */
export default function TrendSection({
  id,
  title,
  description,
  daily,
  total,
  unit,
  className,
}: {
  id: string;
  title: string;
  description: string;
  daily: DailyValue[];
  total: number;
  /** mis. "kunjungan", "pencarian" */
  unit: string;
  className?: string;
}) {
  const points = daily.map((d) => ({
    label: formatDayOfMonth(d.date),
    fullLabel: formatDayLabel(d.date),
    value: d.value,
  }));
  const peak = points.reduce<(typeof points)[number] | null>(
    (best, p) => (!best || p.value > best.value ? p : best),
    null
  );
  const average = points.length ? Math.round(total / points.length) : 0;

  return (
    <SectionCard
      id={id}
      title={title}
      description={description}
      className={className}
      footer={
        points.length > 0 && (
          <dl className="grid w-full grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted">Total</dt>
              <dd className="font-semibold tabular-nums">
                {formatNumber(total)} <span className="font-normal text-muted">{unit}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Rata-rata/hari</dt>
              <dd className="font-semibold tabular-nums">{formatNumber(average)}</dd>
            </div>
            {peak && (
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-xs text-muted">Tertinggi</dt>
                <dd className="font-semibold tabular-nums">
                  {formatNumber(peak.value)} <span className="font-normal text-muted">· {peak.fullLabel}</span>
                </dd>
              </div>
            )}
          </dl>
        )
      }
    >
      {points.length > 0 ? (
        <TrendChart points={points} unit={unit} ariaLabel={`${title}, ${description}`} />
      ) : (
        <EmptyState
          icon={<AdminIcon name="chart" className="h-8 w-8" />}
          title={`Belum ada data ${unit}`}
          description="Data akan tampil setelah ada aktivitas pada periode ini."
        />
      )}
    </SectionCard>
  );
}
