import Link from "next/link";
import type { ReactNode } from "react";
import AdminIcon, { type AdminIconName } from "@/components/admin/shell/AdminIcon";
import { BUSINESS_STATUS_META } from "@/components/admin/status";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { BUSINESS_STATUS_ORDER } from "@/lib/admin-business-verification";
import type { BusinessSubmissionStatus } from "@/types/admin";

/** Badge status pengajuan (PENDING / APPROVED / REJECTED). */
export function BusinessStatusBadge({ status, className }: { status: BusinessSubmissionStatus; className?: string }) {
  const meta = BUSINESS_STATUS_META[status];
  return <StatusBadge label={meta.label} tone={meta.tone} className={className} />;
}

/** Legenda status: "PENDING: menunggu · APPROVED: disetujui · REJECTED: ditolak". */
export function BusinessStatusLegend() {
  return (
    <div className="text-xs text-muted">
      <h3 className="sr-only">Keterangan status</h3>
      <dl className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {BUSINESS_STATUS_ORDER.map((s) => (
          <div key={s} className="flex items-center gap-1.5">
            <dt>
              <BusinessStatusBadge status={s} />
            </dt>
            <dd>{BUSINESS_STATUS_META[s].short}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Catatan di bagian bawah halaman (desain), dengan tautan ke Riwayat Perubahan. */
export function VerificationNote({ historyHref }: { historyHref?: string }) {
  return (
    <aside
      aria-label="Catatan verifikasi"
      className="flex items-start gap-3 rounded-xl border border-slate-200 bg-surface px-4 py-3.5 text-sm text-slate-700 sm:px-5"
    >
      <AdminIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <p>
        Periksa pemilik, alamat, kontak, dan kategori usaha sebelum memutuskan. Persetujuan/penolakan dicatat di{" "}
        {historyHref ? (
          <Link href={historyHref} className="-my-3 inline-block py-3 font-medium text-primary hover:underline lg:-my-1.5 lg:py-1.5">
            Riwayat Perubahan
          </Link>
        ) : (
          "Riwayat Perubahan"
        )}
        . Alasan penolakan wajib diisi dan dapat dibaca pemilik.
      </p>
    </aside>
  );
}

/** Baris ikon + label kecil untuk metadata kartu/panel. */
export function MetaItem({ icon, label, children }: { icon: AdminIconName; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <AdminIcon name={icon} className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      <div className="min-w-0">
        <dt className="sr-only">{label}</dt>
        <dd className="truncate text-sm text-slate-700">{children}</dd>
      </div>
    </div>
  );
}
