import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buttonClasses } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/States";
import type { BusinessSubmissionItem } from "@/types/admin";
import { formatDateShort, formatNumber } from "@/utils/format";
import { BUSINESS_STATUS_META } from "@/components/admin/status";

/** Kartu "Antrean verifikasi usaha": jumlah PENDING + pengajuan terbaru. */
export default function BusinessQueueCard({
  pendingTotal,
  items,
  queueHref,
  itemHref,
  className,
}: {
  pendingTotal: number;
  items: BusinessSubmissionItem[];
  /** Verifikasi Usaha tersaring PENDING */
  queueHref: string;
  /** Verifikasi Usaha dengan panel tinjau terbuka (?tinjau=<id>) */
  itemHref: (id: string) => string;
  className?: string;
}) {
  return (
    <SectionCard
      id="antrean-usaha"
      title="Antrean verifikasi usaha"
      description="Pengajuan usaha dari wisatawan yang menunggu keputusan."
      className={className}
      footer={
        pendingTotal > 0 && (
          <Link href={queueHref} className={buttonClasses({ size: "sm" })}>
            Tinjau pengajuan usaha
            <AdminIcon name="arrowRight" className="h-4 w-4" />
          </Link>
        )
      }
    >
      {pendingTotal === 0 ? (
        <EmptyState
          icon={<AdminIcon name="inbox" className="h-8 w-8" />}
          title="Tidak ada pengajuan menunggu"
          description="Semua pengajuan usaha sudah ditinjau."
        />
      ) : (
        <>
          <p className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight tabular-nums">{formatNumber(pendingTotal)}</span>
            <StatusBadge label="PENDING" tone="warning" />
          </p>

          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Pengajuan terbaru</p>
          <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-100">
            {items.map((item) => {
              const meta = BUSINESS_STATUS_META[item.status];
              return (
                <li key={item.id}>
                  <Link
                    href={itemHref(item.id)}
                    className="flex min-h-14 items-center gap-3 px-3 py-2.5 transition-colors hover:bg-surface"
                  >
                    <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-warning-soft text-warning">
                      <AdminIcon name="store" className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{item.businessName}</span>
                      <span className="block truncate text-xs text-muted">
                        {item.ownerName} · {item.destinationName} · {formatDateShort(item.submittedAt)}
                      </span>
                    </span>
                    <StatusBadge label={meta.label} tone={meta.tone} className="hidden min-[420px]:inline-flex" />
                    <AdminIcon name="arrowRight" className="h-4 w-4 shrink-0 text-slate-400" />
                  </Link>
                </li>
              );
            })}
          </ul>
          {pendingTotal > items.length && (
            <p className="mt-2 text-xs text-muted">
              +{formatNumber(pendingTotal - items.length)} pengajuan lainnya
            </p>
          )}
        </>
      )}
    </SectionCard>
  );
}
