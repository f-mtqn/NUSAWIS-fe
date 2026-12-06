"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { DestinationStatusBadge } from "@/components/admin/destinations/shared";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import type { DuplicateCandidate } from "@/types/admin";

const TITLE_ID = "duplikat-judul";
const DESC_ID = "duplikat-deskripsi";

/** Peringatan kemungkinan duplikat sebelum menyimpan. */
export default function DuplicateWarningDialog({
  candidates,
  pending,
  onReview,
  onConfirm,
  reviewHref,
}: {
  candidates: DuplicateCandidate[] | null;
  pending: boolean;
  /** Tutup dialog dan kembali ke form untuk memeriksa nama/alamat */
  onReview: () => void;
  /** Tetap simpan */
  onConfirm: () => void;
  /** Tautan untuk membuka destinasi yang mirip (tab baru) */
  reviewHref: (id: string) => string;
}) {
  return (
    <Dialog open={Boolean(candidates)} onClose={onReview} dismissible={!pending} labelledBy={TITLE_ID} describedBy={DESC_ID}>
      {candidates && (
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-warning-soft text-warning">
              <AdminIcon name="alert" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 id={TITLE_ID} className="text-lg font-semibold tracking-tight text-ink">
                Kemungkinan destinasi duplikat
              </h2>
              <p id={DESC_ID} className="mt-1 text-sm text-muted">
                {candidates.length === 1 ? "Ada 1 destinasi" : `Ada ${candidates.length} destinasi`} dengan nama atau alamat yang sama.
                Periksa dahulu agar data tidak ganda.
              </p>
            </div>
          </div>

          <ul className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {candidates.map((c) => (
              <li key={c.id} className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
                    {c.name}
                    <DestinationStatusBadge status={c.status} />
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {c.address} · Kec. {c.district}
                  </p>
                </div>
                <a
                  href={reviewHref(c.id)}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-9 shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  Lihat
                  <span className="sr-only"> {c.name} (tab baru)</span>
                  <AdminIcon name="arrowRight" className="h-3.5 w-3.5 -rotate-45" />
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={onReview} disabled={pending}>
              Periksa lagi
            </Button>
            <Button onClick={onConfirm} disabled={pending} aria-busy={pending}>
              {pending ? "Menyimpan…" : "Tetap simpan"}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
