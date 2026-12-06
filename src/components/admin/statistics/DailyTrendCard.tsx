import TrendChart from "@/components/admin/charts/TrendChart";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { DailyValue } from "@/types/admin";
import { formatDayLabel, formatDayMonth, formatDayOfMonth, formatNumber } from "@/utils/format";

/**
 * Kartu tren harian (Kunjungan per hari / Pencarian per hari): grafik garis yang bisa
 * dijelajahi dengan kursor, sentuhan, atau tombol panah, plus garis rata-rata harian.
 */
export default function DailyTrendCard({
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
  /** "kunjungan", "pencarian" */
  unit: string;
  className?: string;
}) {
  // Label sumbu X: tanggal saja bila satu bulan, "28 Sep" bila melintasi bulan
  const multiMonth = daily.length > 0 && daily[0].date.slice(0, 7) !== daily[daily.length - 1].date.slice(0, 7);
  const points = daily.map((d) => ({
    label: multiMonth ? formatDayMonth(d.date) : formatDayOfMonth(d.date),
    fullLabel: formatDayLabel(d.date),
    value: d.value,
  }));
  const hasData = points.some((p) => p.value > 0);
  const average = points.length ? Math.round(total / points.length) : 0;
  const peak = points.reduce<(typeof points)[number] | null>((best, p) => (!best || p.value > best.value ? p : best), null);

  return (
    <SectionCard
      id={id}
      title={title}
      description={description}
      className={className}
      footer={
        hasData && (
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
      {hasData ? (
        <TrendChart
          points={points}
          unit={unit}
          ariaLabel={`${title}, ${description}`}
          reference={points.length > 1 ? { value: average, label: `Rata-rata ${formatNumber(average)}` } : undefined}
        />
      ) : (
        <EmptyState
          icon={<AdminIcon name="chart" className="h-8 w-8" />}
          title={`Belum ada data ${unit}`}
          description="Tidak ada aktivitas tercatat pada periode ini."
        />
      )}
    </SectionCard>
  );
}
