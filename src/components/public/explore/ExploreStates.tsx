import Link from "next/link";
import PublicIcon from "@/components/public/PublicIcon";
import { outlinePillClasses } from "@/components/public/styles";
import { Skeleton } from "@/components/ui/States";
import { PUBLIC_ROUTES } from "@/lib/public-routes";
import { cn } from "@/utils/cn";

export function ResultsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Memuat hasil…</span>
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-4 h-11 w-full rounded-xl" />
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="rounded-2xl border border-slate-200/80 p-2.5">
            <Skeleton className="aspect-[16/10] rounded-xl" />
            <div className="space-y-2 px-1.5 pb-1.5 pt-3.5">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
              <div className="flex justify-between pt-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageNotAvailable({ page, totalPages, lastPageHref }: { page: number; totalPages: number; lastPageHref: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-surface px-6 py-14 text-center">
      <h3 className="text-lg font-semibold text-ink">Halaman {page} tidak ada</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">Hasil pencarian ini hanya sampai halaman {totalPages}.</p>
      <Link href={lastPageHref} className={cn(outlinePillClasses(), "mt-6")}>
        Buka halaman {totalPages}
      </Link>
    </div>
  );
}

export function NoResults({
  resetFiltersHref,
  clearSearchHref,
  hasFilters,
}: {
  resetFiltersHref: string;
  clearSearchHref?: string;
  hasFilters: boolean;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-surface px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-muted shadow-sm ring-1 ring-slate-200">
        <PublicIcon name="search" className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-ink">Tidak ada destinasi yang cocok</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">
        Coba kurangi filter, naikkan harga maksimum, atau gunakan kata kunci lain.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {hasFilters && (
          <Link
            href={resetFiltersHref}
            className={cn(
              "inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover lg:h-10"
            )}
          >
            Reset filter
          </Link>
        )}
        {clearSearchHref && (
          <Link href={clearSearchHref} className={outlinePillClasses()}>
            Hapus pencarian
          </Link>
        )}
        {!hasFilters && !clearSearchHref && (
          <Link href={PUBLIC_ROUTES.home} className={outlinePillClasses()}>
            Kembali ke Beranda
          </Link>
        )}
      </div>
    </div>
  );
}
