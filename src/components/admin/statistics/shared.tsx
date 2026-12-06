import Link from "next/link";
import type { ReactNode } from "react";
import AdminIcon, { type AdminIconName } from "@/components/admin/shell/AdminIcon";
import { DESTINATION_PARAMS } from "@/lib/admin-destinations";
import { cn } from "@/utils/cn";
import { formatPercent } from "@/utils/format";
import type { StatisticsFeedback, StatisticsRoutes } from "./types";

const ratingFmt = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 4.25 → "4,3"; null → "—" */
export const formatRating = (value: number | null | undefined) => (value === null || value === undefined ? "—" : ratingFmt.format(value));

/** "Lihat destinasi" → Kelola Destinasi dengan panel tinjau terbuka */
export const destinationHref = (routes: StatisticsRoutes, id: string) =>
  `${routes.destinations}?${DESTINATION_PARAMS.detail}=${encodeURIComponent(id)}`;

/**
 * Lencana perubahan dibanding periode sebelumnya. Arah selalu ditulis (ikon + teks
 * pembaca layar), tidak hanya warna. `delta` dalam persen atau poin (rating).
 */
export function ChangeBadge({
  delta,
  comparedTo,
  format = (v) => formatPercent(v),
}: {
  delta: number | undefined;
  /** "13–19 Okt 2026" */
  comparedTo: string;
  format?: (absDelta: number) => string;
}) {
  if (delta === undefined || !Number.isFinite(delta)) {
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
        {flat ? "±0" : format(Math.abs(delta))}
      </span>
      <span className="text-muted">vs {comparedTo}</span>
    </span>
  );
}

const FEEDBACK_STYLES = {
  info: { box: "border-primary/20 bg-primary-soft text-primary-strong", icon: "info" },
  success: { box: "border-success/25 bg-success-soft text-success", icon: "tick" },
  warning: { box: "border-warning/30 bg-warning-soft text-ink", icon: "alert" },
  error: { box: "border-danger/30 bg-danger-soft text-danger", icon: "alert" },
} as const;

/** Pesan kontekstual (periode di tautan tidak valid, dsb.) dengan tombol tutup. */
export function FeedbackBanner({ feedback, onDismiss }: { feedback: StatisticsFeedback; onDismiss: () => void }) {
  const style = FEEDBACK_STYLES[feedback.tone];
  return (
    <div role={feedback.tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-2 rounded-xl border px-3 py-2 text-sm print:hidden", style.box)}>
      <AdminIcon name={style.icon} className="mt-2.5 h-4 w-4 shrink-0" />
      <p className="min-w-0 flex-1 py-2">{feedback.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup pesan"
        className="-mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg opacity-70 transition hover:bg-black/5 hover:opacity-100 lg:h-9 lg:w-9"
      >
        <AdminIcon name="close" className="h-4 w-4" />
      </button>
    </div>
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
        <strong className="font-semibold text-slate-700">Definisi:</strong> kunjungan = jumlah masuk selama periode; pengguna
        aktif = akun unik beraktivitas; pencarian = permintaan pencarian; rating = rata-rata ulasan pada periode. Angka
        periode sama dengan{" "}
        <Link href={summaryHref} className="font-medium text-primary underline-offset-2 hover:underline print:no-underline">
          Ringkasan
        </Link>
        .{children}
      </p>
    </aside>
  );
}
