"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button, buttonClasses } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/States";
import type { DestinationReviewItem } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatDateTimeWib, formatNumber } from "@/utils/format";
import { DESTINATION_STATUS_META } from "@/components/admin/status";

type Filter = "ALL" | DestinationReviewItem["status"];

const FILTERS: { id: Filter; label: string }[] = [
  { id: "ALL", label: "Semua" },
  { id: "DRAFT", label: "DRAFT" },
  { id: "VERIFIED", label: "VERIFIED" },
];

/** Tabel "Destinasi perlu ditinjau" + filter status + panel detail (dialog). */
export default function DestinationReviewTable({
  total,
  draftCount,
  verifiedCount,
  items,
  manageHref,
}: {
  total: number;
  draftCount: number;
  verifiedCount: number;
  items: DestinationReviewItem[];
  /** Halaman Kelola Destinasi; detail ditautkan dengan ?tinjau=<id> */
  manageHref: string;
}) {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [selected, setSelected] = useState<DestinationReviewItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const visible = filter === "ALL" ? items : items.filter((i) => i.status === filter);

  // Buka dialog setelah isinya ter-render agar fokus otomatis jatuh ke tombol di dalamnya
  useEffect(() => {
    const dialog = dialogRef.current;
    if (selected && dialog && !dialog.open) dialog.showModal();
  }, [selected]);

  const openDetail = (item: DestinationReviewItem) => setSelected(item);
  const closeDetail = () => dialogRef.current?.close();

  return (
    <SectionCard
      id="perlu-ditinjau"
      title="Destinasi perlu ditinjau"
      description={
        total > 0
          ? `${formatNumber(total)} destinasi belum diterbitkan: ${formatNumber(draftCount)} DRAFT dan ${formatNumber(verifiedCount)} VERIFIED. Dahulukan data yang belum lengkap.`
          : "Semua destinasi sudah diterbitkan."
      }
      actions={
        items.length > 0 && (
          <div role="group" aria-label="Saring berdasarkan status" className="flex rounded-lg bg-slate-100 p-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "h-9 rounded-md px-3 text-xs font-semibold transition-colors",
                  filter === f.id ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        )
      }
      footer={
        total > 0 && (
          <Link href={`${manageHref}?status=belum-terbit`} className={buttonClasses({ size: "sm" })}>
            Lihat {formatNumber(total)} destinasi
            <AdminIcon name="arrowRight" className="h-4 w-4" />
          </Link>
        )
      }
    >
      {visible.length === 0 ? (
        <EmptyState
          icon={<AdminIcon name="check" className="h-8 w-8" />}
          title={items.length === 0 ? "Tidak ada destinasi yang perlu ditinjau" : "Tidak ada destinasi dengan status ini"}
          action={
            items.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => setFilter("ALL")}>
                Tampilkan semua
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Tablet & desktop: tabel */}
          <div className="hidden overflow-x-auto rounded-lg border border-slate-200 md:block">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Destinasi</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Kecamatan</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Perlu ditinjau</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((item) => {
                  const meta = DESTINATION_STATUS_META[item.status];
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-surface/70">
                      <th scope="row" className="px-4 py-3 font-medium text-ink">{item.name}</th>
                      <td className="px-4 py-3 text-slate-700">{item.district}</td>
                      <td className="px-4 py-3">
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </td>
                      <td className="px-4 py-3 text-slate-700">{item.reviewNote}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:bg-primary-soft"
                          onClick={() => openDetail(item)}
                          aria-label={`Tinjau ${item.name}`}
                        >
                          Tinjau
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile: daftar kartu */}
          <ul className="space-y-2 md:hidden">
            {visible.map((item) => {
              const meta = DESTINATION_STATUS_META[item.status];
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => openDetail(item)}
                    aria-label={`Tinjau ${item.name}`}
                    className="flex w-full items-start gap-3 rounded-lg border border-slate-200 p-3 text-left transition-colors hover:border-primary/40 hover:bg-surface"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-ink">{item.name}</span>
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </span>
                      <span className="mt-1 block text-xs text-muted">Kec. {item.district}</span>
                      <span className="mt-1 block text-sm text-slate-700">{item.reviewNote}</span>
                    </span>
                    <span className="mt-0.5 inline-flex items-center gap-1 text-sm font-medium text-primary">
                      Tinjau
                      <AdminIcon name="arrowRight" className="h-4 w-4" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* Panel detail: dialog native (fokus terkunci, Esc menutup) */}
      <dialog
        ref={dialogRef}
        aria-labelledby="detail-destinasi-judul"
        onClose={() => setSelected(null)}
        onClick={(e) => e.target === e.currentTarget && closeDetail()}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-2xl bg-white p-0 shadow-2xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm sm:m-auto sm:max-w-md sm:rounded-2xl"
      >
        {selected && (
          <div className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Tinjau destinasi</p>
                <h3 id="detail-destinasi-judul" className="mt-1 text-xl font-semibold tracking-tight">
                  {selected.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeDetail}
                aria-label="Tutup detail"
                className="-mr-2 -mt-1 inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-slate-100"
              >
                <AdminIcon name="close" className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-muted">Status</dt>
                <dd className="mt-1">
                  <StatusBadge
                    label={DESTINATION_STATUS_META[selected.status].label}
                    tone={DESTINATION_STATUS_META[selected.status].tone}
                  />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Kecamatan</dt>
                <dd className="mt-1 font-medium">{selected.district}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted">Perlu ditinjau</dt>
                <dd className="mt-1 flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 font-medium text-warning">
                  <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                  {selected.reviewNote}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted">Terakhir diperbarui</dt>
                <dd className="mt-1">{formatDateTimeWib(selected.updatedAt)}</dd>
              </div>
            </dl>

            <p className="mt-4 text-xs text-muted">{DESTINATION_STATUS_META[selected.status].hint}</p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={closeDetail}>
                Tutup
              </Button>
              <Link
                href={`${manageHref}?tinjau=${encodeURIComponent(selected.id)}`}
                className={buttonClasses()}
              >
                Buka di Kelola Destinasi
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </SectionCard>
  );
}
