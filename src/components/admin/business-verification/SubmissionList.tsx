"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import type { BusinessSubmissionListItem } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatDateShort } from "@/utils/format";
import { BusinessStatusBadge, MetaItem } from "./shared";

interface ListProps {
  items: BusinessSubmissionListItem[];
  /** Pengajuan yang detailnya sedang dimuat */
  loadingId?: string;
  disabled?: boolean;
  onView: (item: BusinessSubmissionListItem) => void;
}

/** Tombol "Lihat detail" (membuka panel tinjau lewat ?tinjau=<id>). */
function ViewButton({ item, loadingId, disabled, onView, block }: ListProps & { item: BusinessSubmissionListItem; block?: boolean }) {
  const loading = loadingId === item.id;
  return (
    <button
      type="button"
      onClick={() => onView(item)}
      disabled={disabled}
      aria-label={`Lihat detail ${item.businessName}`}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-primary transition-colors",
        "hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60",
        block ? "h-11 w-full border border-primary-muted" : "-mx-2 h-9 px-2"
      )}
    >
      {loading ? <AdminIcon name="refresh" className="h-4 w-4 animate-spin" /> : null}
      Lihat detail
      {!loading && <AdminIcon name="arrowRight" className="h-4 w-4" />}
    </button>
  );
}

/**
 * Daftar pengajuan: tabel pada ≥lg (1024px), grid kartu 2 kolom pada tablet,
 * dan 1 kolom pada mobile.
 */
export default function SubmissionList(props: ListProps) {
  const { items } = props;
  return (
    <>
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 lg:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">
            Daftar pengajuan usaha beserta pemilik, destinasi terkait, tanggal pengajuan, dan status
          </caption>
          <thead className="bg-surface">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold text-ink">Nama usaha</th>
              <th scope="col" className="px-4 py-3 font-semibold text-ink">Pemilik</th>
              <th scope="col" className="px-4 py-3 font-semibold text-ink">Destinasi terkait</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold text-ink">Pengajuan</th>
              <th scope="col" className="px-4 py-3 font-semibold text-ink">Status</th>
              <th scope="col" className="w-36 px-4 py-3 font-semibold text-ink">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr
                key={item.id}
                className={cn("transition-colors hover:bg-slate-50/80", item.status === "PENDING" && "bg-warning-soft/40")}
              >
                <th scope="row" className="max-w-64 px-4 py-3 text-left font-normal">
                  <span className="block font-medium text-ink">{item.businessName}</span>
                  <span className="block text-xs text-muted">{item.category.name}</span>
                </th>
                <td className="px-4 py-3 text-slate-700">{item.owner.name}</td>
                <td className="px-4 py-3 text-slate-700">{item.destination?.name ?? <span className="text-muted">Belum ditautkan</span>}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-700">
                  <time dateTime={item.submittedAt}>{formatDateShort(item.submittedAt)}</time>
                </td>
                <td className="px-4 py-3">
                  <BusinessStatusBadge status={item.status} />
                </td>
                <td className="px-4 py-2">
                  <ViewButton {...props} item={item} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label="Daftar pengajuan usaha" className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(
              "flex flex-col gap-3 rounded-lg border bg-white p-4",
              item.status === "PENDING" ? "border-warning/30" : "border-slate-200"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-medium text-ink">{item.businessName}</h3>
                <p className="text-xs text-muted">{item.category.name}</p>
              </div>
              <BusinessStatusBadge status={item.status} className="shrink-0" />
            </div>
            <dl className="grid gap-1.5">
              <MetaItem icon="user" label="Pemilik">
                {item.owner.name}
              </MetaItem>
              <MetaItem icon="map" label="Destinasi terkait">
                {item.destination?.name ?? <span className="text-muted">Belum ditautkan</span>}
              </MetaItem>
              <MetaItem icon="calendar" label="Tanggal pengajuan">
                Diajukan <time dateTime={item.submittedAt}>{formatDateShort(item.submittedAt)}</time>
              </MetaItem>
            </dl>
            <div className="mt-auto">
              <ViewButton {...props} item={item} block />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
