import TrendChart from "@/components/admin/charts/TrendChart";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { DailyValue } from "@/types/admin";
import { formatDayLabel, formatDayOfMonth, formatNumber } from "@/utils/format";
import { cn } from "@/utils/cn";

/**
 * Kartu grafik "Pengunjung harian" untuk Ringkasan & Statistik.
 * Angka adalah kunjungan MASUK harian, bukan pengunjung di dalam destinasi.
 */
export default function VisitorTrendCard({
  id,
  title,
  description,
  daily,
  total,
  unit = "kunjungan",
  summaryLabel = "Kunjungan",
  className,
}: {
  id: string;
  title: string;
  description: string;
  daily: DailyValue[];
  total: number;
  unit?: string;
  summaryLabel?: string;
  className?: string;
}) {
  const points = daily.map((day) => ({
    label: formatDayOfMonth(day.date),
    fullLabel: formatDayLabel(day.date),
    value: day.value,
  }));
  const hasData = points.length > 0 && points.some((point) => point.value > 0);

  return (
    <SectionCard
      id={id}
      title={title}
      description={description}
      className={cn("rounded-2xl", className)}
      bodyClassName="pt-2 sm:pt-3"
    >
      {hasData ? (
        <>
          <TrendChart points={points} unit={unit} ariaLabel={`${title}. ${description}`} />
          <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-muted sm:text-sm">
            {summaryLabel}: {points.map((point) => formatNumber(point.value)).join(" · ")} · Total{" "}
            <span className="font-semibold text-ink">{formatNumber(total)}</span>
          </p>
        </>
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
