import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { CategoryVisits } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber, formatPercent, niceCeil } from "@/utils/format";

/** Diagram batang horizontal "Kategori terpopuler". Kategori teratas disorot warna utama. */
export default function CategoryBars({
  categories,
  description,
  className,
}: {
  categories: CategoryVisits[];
  description: string;
  className?: string;
}) {
  const sorted = [...categories].sort((a, b) => b.visits - a.visits);
  const total = sorted.reduce((acc, c) => acc + c.visits, 0);
  const max = niceCeil(sorted[0]?.visits ?? 0);

  return (
    <SectionCard id="kategori" title="Kategori terpopuler" description={description} className={className}>
      {sorted.length === 0 ? (
        <EmptyState
          icon={<AdminIcon name="table" className="h-8 w-8" />}
          title="Belum ada kunjungan per kategori"
          description="Data akan tampil setelah ada kunjungan pada periode ini."
        />
      ) : (
        <>
          <ol className="space-y-4">
            {sorted.map((c, i) => {
              const share = total ? (c.visits / total) * 100 : 0;
              return (
                <li key={c.id}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                    <span className={cn("min-w-0 truncate", i === 0 ? "font-semibold text-ink" : "text-slate-700")}>
                      {c.name}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      <span className="font-semibold text-ink">{formatNumber(c.visits)}</span>
                      <span className="ml-1.5 text-xs text-muted">{formatPercent(share)}</span>
                    </span>
                  </div>
                  <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={cn("h-full rounded-full", i === 0 ? "bg-primary" : "bg-slate-400/70")}
                      style={{ width: `${(c.visits / max) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Skala sumbu */}
          <div aria-hidden="true" className="mt-4 flex justify-between border-t border-slate-100 pt-2 text-[11px] text-muted tabular-nums">
            <span>0</span>
            <span>{formatNumber(max / 2)}</span>
            <span>{formatNumber(max)}</span>
          </div>
        </>
      )}
    </SectionCard>
  );
}
