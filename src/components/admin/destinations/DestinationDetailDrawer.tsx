"use client";

import Link from "next/link";
import { useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { DESTINATION_STATUS_META, DESTINATION_STATUS_ORDER } from "@/components/admin/status";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { BADGE_DOT_CLASS } from "@/components/ui/StatusBadge";
import type { DestinationListItem, DestinationStatus } from "@/types/admin";
import { cn } from "@/utils/cn";
import { CrowdMeta, DestinationStatusBadge } from "./shared";

const TITLE_ID = "detail-destinasi-judul";

/**
 * Panel "Lihat / Ubah": detail destinasi, ubah status satu destinasi
 * (tetap lewat dialog konfirmasi), dan tautan ke form ubah data lengkap.
 */
export default function DestinationDetailDrawer({
  destination,
  editHref,
  historyHref,
  pending,
  onClose,
  onRequestStatusChange,
  onDelete,
  onRestore,
}: {
  destination: DestinationListItem | null;
  editHref: string;
  historyHref: string;
  pending?: boolean;
  onClose: () => void;
  onRequestStatusChange: (destination: DestinationListItem, status: DestinationStatus) => void;
  onDelete: (destination: DestinationListItem) => void;
  onRestore: (destination: DestinationListItem) => void;
}) {
  return (
    <Dialog open={destination !== null} onClose={onClose} labelledBy={TITLE_ID} variant="drawer">
      {destination && (
        // key: pilihan status ter-reset saat destinasi / statusnya berubah
        <DrawerBody
          key={`${destination.id}:${destination.status}`}
          destination={destination}
          editHref={editHref}
          historyHref={historyHref}
          pending={pending}
          onClose={onClose}
          onRequestStatusChange={onRequestStatusChange}
          onDelete={onDelete}
          onRestore={onRestore}
        />
      )}
    </Dialog>
  );
}

function DrawerBody({
  destination,
  editHref,
  historyHref,
  pending,
  onClose,
  onRequestStatusChange,
  onDelete,
  onRestore,
}: {
  destination: DestinationListItem;
  editHref: string;
  historyHref: string;
  pending?: boolean;
  onClose: () => void;
  onRequestStatusChange: (destination: DestinationListItem, status: DestinationStatus) => void;
  onDelete: (destination: DestinationListItem) => void;
  onRestore: (destination: DestinationListItem) => void;
}) {
  const [nextStatus, setNextStatus] = useState<DestinationStatus>(destination.status);
  const changed = nextStatus !== destination.status;

  return (
    <>
      <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Detail destinasi</p>
          <h2 id={TITLE_ID} className="mt-1 text-xl font-semibold tracking-tight text-ink">
            {destination.name}
          </h2>
          <div className="mt-2">
            <DestinationStatusBadge status={destination.status} />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail"
          className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink"
        >
          <AdminIcon name="close" className="h-5 w-5" />
        </button>
      </header>

      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
          <div>
            <dt className="text-xs text-muted">Kategori</dt>
            <dd className="mt-1 font-medium text-ink">{destination.category.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Kecamatan</dt>
            <dd className="mt-1 font-medium text-ink">{destination.district.name}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-muted">Pengunjung saat ini / kapasitas</dt>
            <dd className="mt-1 text-ink">
              <CrowdMeta crowd={destination.crowd} />
            </dd>
          </div>
          {destination.status === "PUBLISHED" && (
            <div className="col-span-2">
              <Link
                href={`/destinasi/${encodeURIComponent(destination.slug)}`}
                className="inline-flex min-h-9 items-center gap-1 font-medium text-primary hover:underline"
              >
                Lihat di situs publik
                <AdminIcon name="arrowRight" className="h-3.5 w-3.5 -rotate-45" />
              </Link>
            </div>
          )}
        </dl>

        {destination.isDeleted ? (
          <section className="rounded-xl border border-warning/30 bg-warning-soft p-4">
            <p className="text-sm font-medium text-warning">Destinasi ini sudah dihapus. Pulihkan dulu untuk mengubahnya.</p>
            <Button type="button" className="mt-3 w-full" disabled={pending} onClick={() => onRestore(destination)}>
              Pulihkan destinasi
            </Button>
          </section>
        ) : (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (changed) onRequestStatusChange(destination, nextStatus);
              }}
            >
              <fieldset disabled={pending}>
                <legend className="text-sm font-semibold text-ink">Ubah status</legend>
                <p className="mt-1 text-xs text-muted">Perubahan perlu dikonfirmasi dan dicatat di Riwayat Perubahan.</p>
                <div className="mt-3 space-y-2">
                  {DESTINATION_STATUS_ORDER.map((s) => {
                    const meta = DESTINATION_STATUS_META[s];
                    const checked = nextStatus === s;
                    return (
                      <label
                        key={s}
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30",
                          checked ? "border-primary bg-primary-soft" : "border-slate-200 hover:bg-slate-50"
                        )}
                      >
                        <input
                          type="radio"
                          name="status"
                          value={s}
                          checked={checked}
                          onChange={() => setNextStatus(s)}
                          className="mt-0.5 size-[18px] shrink-0 accent-primary"
                        />
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                            <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", BADGE_DOT_CLASS[meta.tone])} />
                            {meta.label}
                            {s === destination.status && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                saat ini
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted">{meta.hint}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                <Button type="submit" className="mt-3 w-full" disabled={!changed || pending}>
                  {changed ? `Ubah ke ${DESTINATION_STATUS_META[nextStatus].label}` : "Pilih status baru"}
                </Button>
              </fieldset>
            </form>
            <Button
              type="button"
              variant="outline"
              className="w-full text-danger hover:border-danger hover:text-danger"
              disabled={pending}
              onClick={() => onDelete(destination)}
            >
              Hapus destinasi
            </Button>
          </>
        )}
      </div>

      <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Link href={historyHref} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <AdminIcon name="clock" className="h-4 w-4" />
          Riwayat perubahan
        </Link>
        {!destination.isDeleted && (
          <Link href={editHref} className={buttonClasses({ variant: "outline" })}>
            Ubah data lengkap
            <AdminIcon name="arrowRight" className="h-4 w-4" />
          </Link>
        )}
      </footer>
    </>
  );
}
