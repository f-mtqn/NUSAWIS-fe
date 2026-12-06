"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Nomor halaman dengan elipsis: 1 … 4 5 6 … 12 */
export function pageWindow(page: number, totalPages: number, siblings = 1): (number | "gap")[] {
  const pages = new Set([1, totalPages]);
  for (let p = page - siblings; p <= page + siblings; p++) if (p >= 1 && p <= totalPages) pages.add(p);
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => {
    const prev = sorted[i - 1];
    if (prev === undefined || p - prev === 1) return [p];
    // Celah satu nomor ditampilkan langsung, bukan elipsis
    return p - prev === 2 ? [p - 1, p] : (["gap", p] as const);
  });
}

const itemBase =
  "inline-flex h-11 min-w-11 lg:h-10 lg:min-w-10 items-center justify-center gap-1 rounded-lg px-3 text-sm font-medium transition-colors";

/**
 * Paginasi berbasis <Link> (bisa dibuka di tab baru & dirayapi).
 * `onNavigate` opsional untuk mengambil alih navigasi (mis. agar ada pending state).
 */
export function Pagination({
  page,
  totalPages,
  hrefForPage,
  onNavigate,
  label = "Paginasi",
  showWhenSingle = false,
  className,
}: {
  page: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
  onNavigate?: (page: number, event: MouseEvent<HTMLAnchorElement>) => void;
  label?: string;
  /** Tetap tampilkan kontrol (dalam keadaan nonaktif) walau hanya ada satu halaman */
  showWhenSingle?: boolean;
  className?: string;
}) {
  if (totalPages <= 1 && !showWhenSingle) return null;

  const link = (target: number, children: ReactNode, extra: { className?: string; ariaLabel?: string; current?: boolean }) => (
    <Link
      href={hrefForPage(target)}
      scroll={false}
      aria-label={extra.ariaLabel}
      aria-current={extra.current ? "page" : undefined}
      onClick={(e) => {
        if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onNavigate(target, e);
      }}
      className={cn(itemBase, extra.className)}
    >
      {children}
    </Link>
  );

  const disabled = (children: ReactNode) => (
    <span aria-disabled="true" className={cn(itemBase, "cursor-not-allowed text-slate-400")}>
      {children}
    </span>
  );

  const prevLabel = (
    <>
      <span aria-hidden="true">‹</span>
      <span className="hidden sm:inline">Sebelumnya</span>
    </>
  );
  const nextLabel = (
    <>
      <span className="hidden sm:inline">Berikutnya</span>
      <span aria-hidden="true">›</span>
    </>
  );

  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center gap-1">
        <li>
          {page > 1
            ? link(page - 1, prevLabel, { ariaLabel: "Halaman sebelumnya", className: "text-primary hover:bg-primary-soft" })
            : disabled(prevLabel)}
        </li>

        {/* Mobile: ringkas */}
        <li className="px-2 text-sm text-muted sm:hidden">
          Hal. <span className="font-semibold text-ink">{page}</span> / {totalPages}
        </li>

        {/* ≥sm: nomor halaman */}
        {pageWindow(page, totalPages).map((p, i) => (
          <li key={p === "gap" ? `gap-${i}` : p} className="hidden sm:block">
            {p === "gap" ? (
              <span aria-hidden="true" className="inline-flex h-10 w-6 items-center justify-center text-muted">
                …
              </span>
            ) : (
              link(p, p, {
                ariaLabel: `Halaman ${p}`,
                current: p === page,
                className:
                  p === page
                    ? "bg-primary text-white shadow-sm hover:bg-primary-hover"
                    : "text-ink hover:bg-slate-100",
              })
            )}
          </li>
        ))}

        <li>
          {page < totalPages
            ? link(page + 1, nextLabel, { ariaLabel: "Halaman berikutnya", className: "text-primary hover:bg-primary-soft" })
            : disabled(nextLabel)}
        </li>
      </ul>
    </nav>
  );
}
