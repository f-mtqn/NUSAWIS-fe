"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buttonClasses } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import type { DestinationRankingItem, DestinationRankingResult } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import { destinationHref, formatRating } from "./shared";
import type { StatisticsRoutes } from "./types";

export const RANKING_HEADING_ID = "peringkat-destinasi-judul";

function RankBadge({ rank }: { rank: number }) {
  return (
    <span
      className={cn(
        "inline-grid h-8 min-w-8 shrink-0 place-items-center rounded-lg px-1.5 text-sm font-semibold tabular-nums",
        rank <= 3 ? "bg-primary-soft text-primary-strong" : "bg-slate-100 text-slate-600"
      )}
    >
      <span className="sr-only">Peringkat </span>
      {rank}
    </span>
  );
}

function RatingCell({ item }: { item: DestinationRankingItem }) {
  if (item.rating.average === null) return <span className="text-muted">Belum ada ulasan</span>;
  return (
    <span className="inline-flex items-center gap-1 tabular-nums">
      <AdminIcon name="star" className="h-4 w-4 shrink-0 fill-current text-warning" />
      <span className="font-semibold text-ink">{formatRating(item.rating.average)}</span>
      <span className="text-muted">/ {formatNumber(item.rating.reviewCount)} ulasan</span>
    </span>
  );
}

const viewLinkClass = buttonClasses({ variant: "outline", size: "sm", className: "h-11 lg:h-9 print:hidden" });

/** Tabel semantik (desktop & cetak). `printOnly` dipakai untuk daftar lengkap saat ekspor PDF. */
function RankingTable({
  items,
  routes,
  caption,
  className,
}: {
  items: DestinationRankingItem[];
  routes: StatisticsRoutes;
  caption: string;
  className?: string;
}) {
  return (
    <div className={cn("-mx-4 overflow-x-auto sm:-mx-6", className)}>
      <table className="w-full min-w-[46rem] text-left text-sm print:min-w-0">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-y border-slate-200 bg-surface text-xs font-semibold uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="py-2.5 pl-4 pr-3 sm:pl-6">Peringkat / Destinasi</th>
            <th scope="col" className="px-3 py-2.5">Kategori</th>
            <th scope="col" className="px-3 py-2.5 text-right">Kunjungan</th>
            <th scope="col" className="px-3 py-2.5 text-right">Pencarian</th>
            <th scope="col" className="px-3 py-2.5">Rating / ulasan</th>
            <th scope="col" className="py-2.5 pl-3 pr-4 text-right sm:pr-6 print:hidden">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <tr key={item.destination.id} className="transition-colors hover:bg-slate-50/70 print:break-inside-avoid">
              <th scope="row" className="py-3 pl-4 pr-3 font-medium text-ink sm:pl-6">
                <span className="flex items-center gap-3">
                  <RankBadge rank={item.rank} />
                  <span className="min-w-0 break-words">{item.destination.name}</span>
                </span>
              </th>
              <td className="px-3 py-3 text-slate-700">{item.category.name}</td>
              <td className="px-3 py-3 text-right font-semibold tabular-nums text-ink">{formatNumber(item.visits)}</td>
              <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatNumber(item.searches)}</td>
              <td className="px-3 py-3 whitespace-nowrap">
                <RatingCell item={item} />
              </td>
              <td className="py-3 pl-3 pr-4 text-right sm:pr-6 print:hidden">
                <Link
                  href={destinationHref(routes, item.destination.id)}
                  aria-label={`Lihat destinasi ${item.destination.name}`}
                  className={viewLinkClass}
                >
                  Lihat destinasi
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Kartu per destinasi (mobile & tablet). */
function RankingCards({ items, routes }: { items: DestinationRankingItem[]; routes: StatisticsRoutes }) {
  return (
    <ol className="divide-y divide-slate-100 rounded-xl border border-slate-200">
      {items.map((item) => (
        <li key={item.destination.id} className="p-4">
          {/* Mobile: nama → angka → tombol. Tablet: nama + tombol di baris 1, angka selebar kartu di baris 2. */}
          <article
            aria-labelledby={`peringkat-${item.destination.id}`}
            className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4"
          >
            <div className="flex min-w-0 items-start gap-3">
              <RankBadge rank={item.rank} />
              <div className="min-w-0">
                <h3 id={`peringkat-${item.destination.id}`} className="break-words font-semibold text-ink">
                  {item.destination.name}
                </h3>
                <p className="text-sm text-muted">{item.category.name}</p>
              </div>
            </div>
            <dl className="order-2 grid grid-cols-3 gap-2 text-sm sm:order-3 sm:col-span-2 sm:pl-11">
              <div>
                <dt className="text-xs text-muted">Kunjungan</dt>
                <dd className="font-semibold tabular-nums text-ink">{formatNumber(item.visits)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Pencarian</dt>
                <dd className="font-semibold tabular-nums text-ink">{formatNumber(item.searches)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Rating</dt>
                <dd className="tabular-nums">
                  {item.rating.average === null ? (
                    <span className="text-muted">—</span>
                  ) : (
                    <>
                      <span className="font-semibold text-ink">{formatRating(item.rating.average)}</span>
                      <span className="text-xs text-muted"> · {formatNumber(item.rating.reviewCount)}</span>
                      <span className="sr-only"> ulasan</span>
                    </>
                  )}
                </dd>
              </div>
            </dl>
            <Link
              href={destinationHref(routes, item.destination.id)}
              aria-label={`Lihat destinasi ${item.destination.name}`}
              className={cn(viewLinkClass, "order-3 w-full sm:order-2 sm:w-auto")}
            >
              Lihat destinasi
              <AdminIcon name="arrowRight" className="h-4 w-4" />
            </Link>
          </article>
        </li>
      ))}
    </ol>
  );
}

/**
 * "Peringkat destinasi": diurutkan berdasarkan kunjungan. Tabel semantik di ≥lg,
 * kartu di bawahnya. Saat cetak/PDF, `printItems` (seluruh peringkat) menggantikan halaman aktif.
 */
export default function DestinationRanking({
  result,
  printItems,
  routes,
  periodText,
  hrefForPage,
  onNavigate,
  onResetPeriod,
  className,
}: {
  result: DestinationRankingResult;
  printItems: DestinationRankingItem[] | null;
  routes: StatisticsRoutes;
  /** "20–26 Oktober 2026" */
  periodText: string;
  hrefForPage: (page: number) => string;
  onNavigate: (page: number, event: MouseEvent<HTMLAnchorElement>) => void;
  onResetPeriod?: () => void;
  className?: string;
}) {
  const { items, page, pageSize, totalItems, totalPages } = result;
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);
  const description = `Diurutkan berdasarkan kunjungan · ${periodText}`;

  return (
    <SectionCard
      id="peringkat-destinasi"
      title="Peringkat destinasi"
      description={description}
      className={className}
      footer={
        totalItems > 0 && (
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
            <p aria-live="polite" className="text-sm text-muted tabular-nums">
              Menampilkan {formatNumber(start)}–{formatNumber(end)} dari {formatNumber(totalItems)} data · Halaman{" "}
              {formatNumber(page)} dari {formatNumber(totalPages)}
            </p>
            <Pagination
              page={page}
              totalPages={totalPages}
              hrefForPage={hrefForPage}
              onNavigate={onNavigate}
              label="Paginasi peringkat destinasi"
            />
          </div>
        )
      }
    >
      {totalItems === 0 ? (
        <EmptyState
          icon={<AdminIcon name="table" className="h-8 w-8" />}
          title="Belum ada peringkat"
          description="Tidak ada kunjungan destinasi pada periode ini."
          action={
            onResetPeriod && (
              <button type="button" onClick={onResetPeriod} className={buttonClasses({ variant: "outline" })}>
                Tampilkan 7 hari terakhir
              </button>
            )
          }
        />
      ) : (
        <>
          <div className="print:hidden">
            <RankingTable items={items} routes={routes} caption={`Peringkat destinasi, ${description}`} className="hidden lg:block" />
            <div className="lg:hidden">
              <RankingCards items={items} routes={routes} />
            </div>
          </div>
          {/* Cetak/PDF: seluruh peringkat (bila tersedia), selain itu halaman aktif */}
          <RankingTable
            items={printItems ?? items}
            routes={routes}
            caption={`Peringkat destinasi, ${description}`}
            className="hidden print:block"
          />
        </>
      )}
    </SectionCard>
  );
}
