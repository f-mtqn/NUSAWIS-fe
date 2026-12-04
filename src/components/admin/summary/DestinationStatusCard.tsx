import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buttonClasses } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { BADGE_DOT_CLASS } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/States";
import type { DestinationStatus } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatDateLong, formatNumber, formatPercent } from "@/utils/format";
import { DESTINATION_STATUS_META, DESTINATION_STATUS_ORDER } from "@/components/admin/status";

/** Kartu "Status destinasi": total + komposisi DRAFT / VERIFIED / PUBLISHED. */
export default function DestinationStatusCard({
  total,
  byStatus,
  asOf,
  periodVisits,
  manageHref,
  className,
}: {
  total: number;
  byStatus: Record<DestinationStatus, number>;
  asOf: string;
  periodVisits: number;
  manageHref: string;
  className?: string;
}) {
  return (
    <SectionCard
      id="status-destinasi"
      title="Status destinasi"
      description={`Jumlah kumulatif per ${formatDateLong(asOf)}.`}
      className={className}
      footer={
        <Link href={manageHref} className={buttonClasses({ variant: "outline", size: "sm" })}>
          Kelola Destinasi
          <AdminIcon name="arrowRight" className="h-4 w-4" />
        </Link>
      }
    >
      {total === 0 ? (
        <EmptyState
          icon={<AdminIcon name="map" className="h-8 w-8" />}
          title="Belum ada destinasi terdaftar"
          action={
            <Link href="/admin/destinasi/baru" className={buttonClasses({ size: "sm" })}>
              Tambah destinasi
            </Link>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted">
            <span className="text-3xl font-semibold tracking-tight text-ink tabular-nums">{formatNumber(total)}</span>{" "}
            destinasi terdaftar
          </p>

          {/* Bar komposisi */}
          <div aria-hidden="true" className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full bg-slate-100">
            {DESTINATION_STATUS_ORDER.map((s) =>
              byStatus[s] > 0 ? (
                <div
                  key={s}
                  className={cn("h-full first:rounded-l-full last:rounded-r-full", BADGE_DOT_CLASS[DESTINATION_STATUS_META[s].tone])}
                  style={{ width: `${(byStatus[s] / total) * 100}%` }}
                />
              ) : null
            )}
          </div>

          <ul className="mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
            {DESTINATION_STATUS_ORDER.map((s) => {
              const meta = DESTINATION_STATUS_META[s];
              return (
                <li
                  key={s}
                  title={meta.hint}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-surface px-3 py-2 min-[420px]:block"
                >
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted">
                    <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", BADGE_DOT_CLASS[meta.tone])} />
                    {meta.label}
                  </p>
                  <p className="text-lg font-semibold tabular-nums min-[420px]:mt-0.5">
                    {formatNumber(byStatus[s])}
                    <span className="ml-1.5 text-xs font-normal text-muted">{formatPercent((byStatus[s] / total) * 100)}</span>
                  </p>
                </li>
              );
            })}
          </ul>

          <p className="mt-4 text-xs text-muted">Total kunjungan periode ini: {formatNumber(periodVisits)}.</p>
        </>
      )}
    </SectionCard>
  );
}
