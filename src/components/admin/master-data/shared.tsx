import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import type { CellLayout } from "./MasterDataTable";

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
