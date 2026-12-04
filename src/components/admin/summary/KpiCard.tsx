import Link from "next/link";
import AdminIcon, { type AdminIconName } from "@/components/admin/shell/AdminIcon";
import { cn } from "@/utils/cn";
import { formatNumber, formatPercent } from "@/utils/format";

export interface KpiCardProps {
  label: string;
  value: number;
  /** Keterangan di bawah angka, mis. "18 DRAFT · 22 VERIFIED · 80 PUBLISHED" */
  caption: string;
  icon: AdminIconName;
  /** Tujuan saat kartu diklik */
  href: string;
  /** Perubahan (%) dibanding periode sebelumnya */
  change?: number;
  /** Sorot kartu yang butuh tindakan (mis. antrean menunggu) */
  highlight?: boolean;
}

export default function KpiCard({ label, value, caption, icon, href, change, highlight }: KpiCardProps) {
  const up = change !== undefined && change >= 0;

  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full flex-col rounded-xl border bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-5",
        highlight ? "border-warning/30" : "border-slate-200"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium leading-snug text-muted sm:text-sm">{label}</p>
        <span
          aria-hidden="true"
          className={cn(
            "grid h-8 w-8 shrink-0 place-items-center rounded-lg sm:h-9 sm:w-9",
            highlight ? "bg-warning-soft text-warning" : "bg-primary-soft text-primary"
          )}
        >
          <AdminIcon name={icon} className="h-5 w-5" />
        </span>
      </div>

      <p className="mt-2 text-2xl font-semibold sm:text-3xl tracking-tight text-ink tabular-nums">{formatNumber(value)}</p>

      <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 text-xs text-muted">
        <span>{caption}</span>
        {change !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold",
              up ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
            )}
          >
            <AdminIcon name={up ? "trendUp" : "trendDown"} className="h-3.5 w-3.5" />
            <span className="sr-only">{up ? "naik" : "turun"}</span>
            {formatPercent(Math.abs(change))}
            <span className="sr-only"> dibanding periode sebelumnya</span>
          </span>
        )}
      </div>
    </Link>
  );
}

export function KpiGrid({ items }: { items: KpiCardProps[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {items.map((item) => (
        <li key={item.label}>
          <KpiCard {...item} />
        </li>
      ))}
    </ul>
  );
}
