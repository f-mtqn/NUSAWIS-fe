import type { ReactNode } from "react";
import AdminIcon, { type AdminIconName } from "@/components/admin/shell/AdminIcon";
import type { StatisticsKpis } from "@/types/admin";
import { formatNumber, percentChange } from "@/utils/format";
import { ChangeBadge, formatRating } from "./shared";

interface StatKpi {
  id: string;
  label: string;
  icon: AdminIconName;
  value: ReactNode;
  caption: string;
  change: ReactNode;
}

/**
 * 4 kartu KPI. Bertumpuk di mobile, 2 kolom di tablet–desktop, 1 baris di layar lebar (xl).
 * Kartu tidak dapat diklik (bukan navigasi); perubahan dibanding periode sebelumnya
 * yang sama panjang ditulis lengkap untuk pembaca layar.
 */
export default function StatKpiGrid({
  kpis,
  periodLabel,
  previousLabel,
}: {
  kpis: StatisticsKpis;
  /** "20–26 Okt 2026" */
  periodLabel: string;
  /** "13–19 Okt 2026"; kosong bila pembandingnya di luar jangkauan data */
  previousLabel?: string;
}) {
  const { visits, pageViews, searches, rating } = kpis;

  const items: StatKpi[] = [
    {
      id: "kunjungan",
      label: "Total kunjungan",
      icon: "map",
      value: formatNumber(visits.total),
      caption: `Jumlah masuk · ${periodLabel}`,
      change: <ChangeBadge delta={percentChange(visits.total, visits.previousTotal)} comparedTo={previousLabel} />,
    },
    {
      id: "dilihat",
      label: "Halaman destinasi dilihat",
      icon: "eye",
      value: formatNumber(pageViews.total),
      caption: periodLabel,
      change: <ChangeBadge delta={percentChange(pageViews.total, pageViews.previousTotal)} comparedTo={previousLabel} />,
    },
    {
      id: "pencarian",
      label: "Total pencarian",
      icon: "search",
      value: formatNumber(searches.total),
      caption: periodLabel,
      change: <ChangeBadge delta={percentChange(searches.total, searches.previousTotal)} comparedTo={previousLabel} />,
    },
    {
      id: "rating",
      label: "Rating rata-rata",
      icon: "star",
      value: (
        <>
          {formatRating(rating.average)}
          <span className="ml-1 text-base font-medium text-muted sm:text-lg">/ 5</span>
        </>
      ),
      caption: `Dari seluruh ${formatNumber(rating.reviewCount)} ulasan`,
      change: (
        <span className="text-xs text-muted">
          <span className="font-semibold tabular-nums text-ink">{formatNumber(rating.newInPeriod)}</span> ulasan baru pada periode ini
        </span>
      ),
    },
  ];

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4 print:grid-cols-4 print:gap-2">
      {items.map((item) => (
        <li key={item.id} className="flex">
          <article
            aria-labelledby={`kpi-${item.id}`}
            className="flex w-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5 print:break-inside-avoid print:p-3 print:shadow-none"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 id={`kpi-${item.id}`} className="text-sm font-medium leading-snug text-muted">
                {item.label}
              </h3>
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary print:hidden">
                <AdminIcon name={item.icon} className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-1.5 text-3xl font-semibold tracking-tight text-ink tabular-nums">{item.value}</p>
            <p className="mt-1 text-xs text-muted">{item.caption}</p>
            <div className="mt-auto pt-3">{item.change}</div>
          </article>
        </li>
      ))}
    </ul>
  );
}
