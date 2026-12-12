import Link from "next/link";
import type { ReactNode } from "react";
import { pageWindow } from "@/utils/pagination";
import { cn } from "@/utils/cn";

const ITEM =
  "inline-flex h-11 min-w-11 items-center justify-center rounded-xl border px-3.5 text-sm font-semibold transition-colors lg:h-10 lg:min-w-10";

/**
 * Paginasi gaya desain: Sebelumnya · 1 2 3 … · Berikutnya.
 * Mobile: ringkas ("3 / 10"); ≥sm: nomor halaman. Halaman aktif terisi primary.
 */
export default function ExplorePagination({
  page,
  totalPages,
  hrefForPage,
}: {
  page: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const edge = (target: number, enabled: boolean, label: string, children: ReactNode) =>
    enabled ? (
      <Link
        href={hrefForPage(target)}
        aria-label={label}
        className={cn(ITEM, "border-slate-300 bg-white text-ink hover:border-primary hover:text-primary")}
      >
        {children}
      </Link>
    ) : (
      <span aria-disabled="true" className={cn(ITEM, "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400")}>
        {children}
      </span>
    );

  return (
    <nav aria-label="Halaman hasil">
      <ul className="flex flex-wrap items-center gap-2">
        <li>{edge(page - 1, page > 1, "Halaman sebelumnya", "Sebelumnya")}</li>

        <li className="px-1 text-sm text-muted sm:hidden" aria-current="page">
          <span className="font-semibold text-ink">{page}</span> / {totalPages}
        </li>

        {pageWindow(page, totalPages, 2).map((p, i) => (
          <li key={p === "gap" ? `gap-${i}` : p} className="hidden sm:block">
            {p === "gap" ? (
              <span aria-hidden="true" className="inline-flex h-10 w-6 items-center justify-center text-muted">
                …
              </span>
            ) : (
              <Link
                href={hrefForPage(p)}
                aria-label={`Halaman ${p}`}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  ITEM,
                  p === page
                    ? "border-primary bg-primary text-white shadow-sm hover:bg-primary-hover"
                    : "border-slate-300 bg-white text-primary hover:border-primary hover:bg-primary-soft"
                )}
              >
                {p}
              </Link>
            )}
          </li>
        ))}

        <li>{edge(page + 1, page < totalPages, "Halaman berikutnya", "Berikutnya")}</li>
      </ul>
    </nav>
  );
}
