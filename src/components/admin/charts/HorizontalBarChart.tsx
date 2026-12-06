import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { formatNumber, formatPercent, niceCeil } from "@/utils/format";

export interface BarDatum {
  id: string;
  label: ReactNode;
  value: number;
  /** Teks nilai yang tampil; bawaan angka terformat, mis. "600 ulasan" */
  valueText?: string;
}

/**
 * Diagram batang horizontal tanpa library (Kategori terpopuler, Distribusi rating, …).
 * - Nilai & label selalu tampil sebagai teks (tidak bergantung warna/hover), sehingga
 *   pembaca layar membaca daftar bernomor biasa; batangnya dekoratif.
 * - Batang dengan nilai terbesar disorot warna utama.
 * - Skala sumbu 0 / ½ / maks dibulatkan (5.400 → 6.000; 600 → 600).
 */
export default function HorizontalBarChart({
  items,
  ariaLabel,
  showShare = false,
  ordered = true,
  className,
}: {
  items: BarDatum[];
  ariaLabel: string;
  /** Tampilkan persentase terhadap total di samping nilai */
  showShare?: boolean;
  /** Daftar bernomor (peringkat) atau tidak (mis. bintang 5→1) */
  ordered?: boolean;
  className?: string;
}) {
  const total = items.reduce((acc, d) => acc + d.value, 0);
  const top = Math.max(...items.map((d) => d.value), 0);
  const max = niceCeil(top);
  const List = ordered ? "ol" : "ul";

  return (
    <div className={className}>
      <List aria-label={ariaLabel} className="space-y-4">
        {items.map((d) => {
          const highlight = top > 0 && d.value === top;
          return (
            <li key={d.id}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className={cn("min-w-0 truncate", highlight ? "font-semibold text-ink" : "text-slate-700")}>
                  {d.label}
                </span>
                <span className="shrink-0 tabular-nums">
                  <span className="font-semibold text-ink">{d.valueText ?? formatNumber(d.value)}</span>
                  {showShare && (
                    <span className="ml-1.5 text-xs text-muted">{formatPercent(total ? (d.value / total) * 100 : 0)}</span>
                  )}
                </span>
              </div>
              <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-slate-100 print:border print:border-slate-300">
                <div
                  className={cn("h-full rounded-full", highlight ? "bg-primary" : "bg-slate-400/70")}
                  style={{ width: `${(d.value / max) * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </List>

      {/* Skala sumbu */}
      <div aria-hidden="true" className="mt-4 flex justify-between border-t border-slate-100 pt-2 text-[11px] text-muted tabular-nums">
        <span>0</span>
        <span>{formatNumber(max / 2)}</span>
        <span>{formatNumber(max)}</span>
      </div>
    </div>
  );
}
