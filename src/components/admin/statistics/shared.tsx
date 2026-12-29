import Link from "next/link";
import type { ReactNode } from "react";
import AdminIcon, { type AdminIconName } from "@/components/admin/shell/AdminIcon";
import { DESTINATION_PARAMS } from "@/lib/admin-destinations";
import { cn } from "@/utils/cn";
import { formatPercent } from "@/utils/format";
import type { StatisticsRoutes } from "./types";

const ratingFmt = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 4.25 → "4,3"; null → "—" */
export const formatRating = (value: number | null | undefined) => (value === null || value === undefined ? "—" : ratingFmt.format(value));

/** "Lihat destinasi" → Kelola Destinasi dengan panel tinjau terbuka */
export const destinationHref = (routes: StatisticsRoutes, id: string) =>
  `${routes.destinations}?${DESTINATION_PARAMS.detail}=${encodeURIComponent(id)}`;

/**
 * Lencana perubahan dibanding periode sebelumnya. Arah selalu ditulis (ikon + teks
 * pembaca layar), tidak hanya warna.
 */
export function ChangeBadge({
  delta,
  comparedTo,
}: {
  /** Dalam persen */
  delta: number | undefined;
  /** "13–19 Okt 2026" */
  comparedTo?: string;
}) {
  if (delta === undefined || !Number.isFinite(delta) || !comparedTo) {
    return <span className="text-xs text-muted">Belum ada pembanding</span>;
  }
  const flat = Math.abs(delta) < 0.05;
  const up = delta > 0;
  const icon: AdminIconName | null = flat ? null : up ? "trendUp" : "trendDown";
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
      <span
        className={cn(
          "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tabular-nums",
          flat ? "bg-slate-100 text-slate-600" : up ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
        )}
      >
        {icon && <AdminIcon name={icon} className="h-3.5 w-3.5" />}
        <span className="sr-only">{flat ? "tetap" : up ? "naik" : "turun"}</span>
        {flat ? "±0" : formatPercent(Math.abs(delta))}
      </span>
      <span className="text-muted">vs {comparedTo}</span>
    </span>
  );
}

/** Catatan definisi metrik di bagian bawah halaman (sesuai desain). */
export function DefinitionsNote({ summaryHref, children }: { summaryHref: string; children?: ReactNode }) {
  return (
    <aside
      aria-label="Definisi metrik"
      className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-muted sm:text-sm print:break-inside-avoid"
    >
      <AdminIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <p>
        <strong className="font-semibold text-slate-700">Definisi:</strong> kunjungan = pengunjung masuk yang
        dicatat pengelola; halaman dilihat = berapa kali halaman destinasi dibuka; pencarian = permintaan pencarian; rating =
        rata-rata seluruh ulasan. Angka
        periode sama dengan{" "}
        <Link href={summaryHref} className="font-medium text-primary underline-offset-2 hover:underline print:no-underline">
          Ringkasan
        </Link>
        .{children}
      </p>
    </aside>
  );
}
