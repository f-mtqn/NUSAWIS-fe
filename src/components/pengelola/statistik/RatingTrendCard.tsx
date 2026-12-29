"use client";

import TrendChart from "@/components/admin/charts/TrendChart";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import { formatDayLabel, formatDayOfMonth, formatDecimal1 } from "@/utils/format";

/**
 * Grafik tren rating kumulatif dengan sumbu 4,0–5,0.
 * BELUM DIPASANG: backend belum punya datanya per destinasi.
 */
export default function RatingTrendCard({
  daily,
  destinationName,
  periodLabel,
}: {
  daily: { date: string; value: number }[];
  destinationName: string;
  periodLabel: string;
}) {
  const points = daily.map((day) => ({
    label: formatDayOfMonth(day.date),
    fullLabel: formatDayLabel(day.date),
    value: day.value,
  }));

  return (
    <SectionCard
      id="tren-rating"
      title="Tren rating"
      description={`Rata-rata kumulatif / 5 · ${destinationName} · ${periodLabel}`}
      className="rounded-2xl"
      bodyClassName="pt-2 sm:pt-3"
    >
      {points.length > 0 ? (
        <>
          <TrendChart
            points={points}
            unit="dari 5"
            ariaLabel={`Tren rating ${destinationName}, ${periodLabel}`}
            domain={{ min: 4, max: 5 }}
            valueFormat={formatDecimal1}
          />
          <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-muted sm:text-sm">
            Nilai: {points.map((point) => formatDecimal1(point.value)).join(" · ")}
          </p>
        </>
      ) : (
        <EmptyState
          icon={<AdminIcon name="star" className="h-8 w-8" />}
          title="Belum ada data rating"
          description="Rating akan tampil setelah ada ulasan pada periode ini."
        />
      )}
    </SectionCard>
  );
}
