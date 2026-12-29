import HorizontalBarChart from "@/components/admin/charts/HorizontalBarChart";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import { formatNumber } from "@/utils/format";
import { formatRating } from "./shared";

interface RatingBucket {
  stars: number;
  count: number;
}

/**
 * "Distribusi rating": jumlah ulasan per bintang (5 → 1).
 * BELUM DIPASANG: backend belum punya endpoint jumlah ulasan per bintang.
 */
export default function RatingDistributionCard({
  ratings,
  average,
  reviewCount,
  periodText,
  scopeText,
  className,
}: {
  ratings: RatingBucket[];
  average: number | null;
  reviewCount: number;
  /** "20–26 Oktober 2026" */
  periodText: string;
  /** "Semua destinasi Kabupaten ABC" */
  scopeText: string;
  className?: string;
}) {
  const sorted = [...ratings].sort((a, b) => b.stars - a.stars);
  const description = `Ulasan dibuat ${periodText} · Rata-rata ${formatRating(average)} / 5`;

  return (
    <SectionCard
      id="distribusi-rating"
      title="Distribusi rating"
      description={description}
      className={className}
      footer={
        reviewCount > 0 && (
          <p className="text-sm text-muted">
            Total <span className="font-semibold text-ink tabular-nums">{formatNumber(reviewCount)}</span> ulasan · {scopeText}.
          </p>
        )
      }
    >
      {reviewCount > 0 ? (
        <HorizontalBarChart
          ariaLabel={`Jumlah ulasan per bintang, ${periodText}`}
          ordered={false}
          items={sorted.map((r) => ({
            id: String(r.stars),
            label: (
              <span className="inline-flex items-center gap-1.5">
                <AdminIcon name="star" className="h-4 w-4 shrink-0 fill-current text-warning" />
                {r.stars} bintang
              </span>
            ),
            value: r.count,
            valueText: `${formatNumber(r.count)} ulasan`,
          }))}
        />
      ) : (
        <EmptyState
          icon={<AdminIcon name="star" className="h-8 w-8" />}
          title="Belum ada ulasan"
          description="Tidak ada ulasan yang dibuat pada periode ini."
        />
      )}
    </SectionCard>
  );
}
