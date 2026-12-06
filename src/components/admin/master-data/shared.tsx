import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import type { CellLayout } from "./MasterDataTable";

const WORDS = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"];

/** 6 → "enam" (angka biasa di atas sepuluh) */
export const numberWord = (n: number) => WORDS[n] ?? formatNumber(n);

/** Jumlah pemakaian; tertaut ke Kelola Destinasi yang sudah tersaring bila ada `href`. */
export function UsageCount({ count, href, label }: { count: number; href?: string; label: string }) {
  const text = `${formatNumber(count)} destinasi`;
  if (!href || count === 0) return <span className={cn(count === 0 && "text-muted")}>{text}</span>;
  return (
    <Link
      href={href}
      aria-label={`${text} ${label} — lihat di Kelola Destinasi`}
      className="-mx-1 inline-flex min-h-8 items-center rounded px-1 font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      {text}
    </Link>
  );
}

/** Label aturan hapus, mis. "Hapus tidak tersedia · masih digunakan". */
export function RuleTag({ tone, children }: { tone: "locked" | "free"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-start gap-1.5 rounded-md px-2 py-1 text-xs font-medium",
        tone === "locked" ? "bg-slate-100 text-slate-700" : "bg-success-soft text-success"
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="mt-px h-3.5 w-3.5 shrink-0">
        {tone === "locked" ? (
          <path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" strokeLinejoin="round" />
        ) : (
          <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
      <span>{children}</span>
    </span>
  );
}

/** Tombol aksi baris: gaya tautan di tabel, tombol bergaris di kartu mobile. */
export function RowAction({
  layout,
  onClick,
  children,
  label,
  disabled,
  tone = "primary",
  describedBy,
}: {
  layout: CellLayout;
  onClick: () => void;
  children: ReactNode;
  /** Label lengkap untuk pembaca layar, mis. "Ubah deskripsi Kuliner" */
  label?: string;
  disabled?: boolean;
  tone?: "primary" | "danger";
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-describedby={describedBy}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:text-slate-400",
        layout === "table"
          ? "-mx-1.5 min-h-9 px-1.5 hover:underline disabled:no-underline"
          : "h-11 border border-line bg-white px-4 hover:border-current disabled:border-slate-200 disabled:bg-slate-50",
        tone === "primary" ? "text-primary" : "text-danger"
      )}
    >
      {children}
    </button>
  );
}
