import Link from "next/link";
import CrowdBadge, { CrowdSymbolIcon } from "@/components/public/CrowdBadge";
import PublicIcon from "@/components/public/PublicIcon";
import { EmptyState } from "@/components/ui/States";
import {
  CROWD_LEVEL_META,
  CROWD_LEVEL_ORDER,
  PUBLIC_ROUTES,
  destinationHref,
  formatRelativeTime,
} from "@/lib/public-routes";
import { formatNumber } from "@/utils/format";
import type { CrowdStatusItem } from "@/types/public";
import SectionHeader from "./SectionHeader";
import { outlinePillClasses } from "@/components/public/styles";

/** Tingkat Keramaian Saat Ini: baris status + legenda simbol + CTA jelajahi. */
export default function CrowdStatusList({ items, generatedAt }: { items: CrowdStatusItem[]; generatedAt: string }) {
  return (
    <section aria-labelledby="crowd-title">
      <SectionHeader
        id="crowd-title"
        title="Tingkat Keramaian Saat Ini"
        description="Periksa waktu pembaruan sebelum menentukan kunjungan."
      />

      {items.length > 0 ? (
        <ul className="mt-8 flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.destinationId}>
              <Link
                href={destinationHref(item.slug)}
                className="group flex min-h-[4.5rem] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-slate-300 hover:shadow-[0_10px_24px_-14px_rgba(15,23,42,0.25)] sm:px-5"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink group-hover:text-primary-strong">{item.name}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted">
                    <span>{formatNumber(item.visitorCount)} pengunjung</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Diperbarui{" "}
                      <time dateTime={item.updatedAt}>{formatRelativeTime(item.updatedAt, generatedAt)}</time>
                    </span>
                  </p>
                </div>
                <CrowdBadge level={item.crowdLevel} className="px-3 py-1" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          className="mt-8 rounded-2xl py-12"
          icon={<PublicIcon name="users" className="h-8 w-8" />}
          title="Data keramaian belum tersedia"
          description="Status akan tampil setelah pengelola destinasi memperbarui jumlah pengunjung."
        />
      )}

      <p className="mt-5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] leading-relaxed text-muted">
        {CROWD_LEVEL_ORDER.map((level, i) => (
          <span key={level} className="inline-flex items-center gap-1">
            <CrowdSymbolIcon symbol={CROWD_LEVEL_META[level].symbol} className="h-3 w-3" />
            {CROWD_LEVEL_META[level].label}
            {i < CROWD_LEVEL_ORDER.length - 1 ? <span aria-hidden="true"> ·</span> : "."}
          </span>
        ))}
        <span>Status selalu disertai simbol dan teks. Seluruh angka adalah contoh fiktif.</span>
      </p>

      <div className="mt-8">
        <Link href={PUBLIC_ROUTES.explore} className={outlinePillClasses()}>
          Jelajahi semua tujuan
          <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
        </Link>
      </div>
    </section>
  );
}
