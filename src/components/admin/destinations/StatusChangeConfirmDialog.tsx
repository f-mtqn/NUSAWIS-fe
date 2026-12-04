"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { DESTINATION_STATUS_META, DESTINATION_STATUS_ORDER } from "@/components/admin/status";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import type { DestinationListItem, DestinationStatus } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import { DestinationStatusBadge } from "./shared";

const TITLE_ID = "konfirmasi-status-judul";
const DESC_ID = "konfirmasi-status-deskripsi";
const MAX_NAMES = 5;

export interface StatusChangeRequest {
  items: DestinationListItem[];
  target: DestinationStatus;
  origin: "bulk" | "detail";
}

/**
 * Konfirmasi sebelum mengubah status (massal maupun satu destinasi).
 * Menampilkan ringkasan perpindahan status, peringatan bila DRAFT langsung
 * diterbitkan, dan baris yang dilewati karena statusnya sudah sama.
 */
export default function StatusChangeConfirmDialog({
  request,
  pending,
  error,
  onConfirm,
  onCancel,
}: {
  request: StatusChangeRequest | null;
  pending: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog
      open={request !== null}
      onClose={onCancel}
      labelledBy={TITLE_ID}
      describedBy={DESC_ID}
      dismissible={!pending}
    >
      {request && <ConfirmBody request={request} pending={pending} error={error} onConfirm={onConfirm} onCancel={onCancel} />}
    </Dialog>
  );
}

function ConfirmBody({
  request,
  pending,
  error,
  onConfirm,
  onCancel,
}: {
  request: StatusChangeRequest;
  pending: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { items, target } = request;
  const targetMeta = DESTINATION_STATUS_META[target];
  const changing = items.filter((i) => i.status !== target);
  const skipped = items.length - changing.length;
  const transitions = DESTINATION_STATUS_ORDER.map((from) => ({
    from,
    count: changing.filter((i) => i.status === from).length,
  })).filter((t) => t.count > 0);
  const publishingDrafts = target === "PUBLISHED" ? changing.filter((i) => i.status === "DRAFT").length : 0;
  const single = changing.length === 1 ? changing[0] : null;

  return (
    <div className="overflow-y-auto p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
          <AdminIcon name="refresh" className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 id={TITLE_ID} className="text-lg font-semibold tracking-tight text-ink">
            Ubah status ke {targetMeta.label}?
          </h2>
          <p id={DESC_ID} className="mt-1 text-sm text-muted">
            {changing.length === 0
              ? `Semua destinasi terpilih sudah berstatus ${targetMeta.label}.`
              : single
                ? `${single.name} akan diubah ke ${targetMeta.label}. ${targetMeta.hint}`
                : `${formatNumber(changing.length)} destinasi akan diubah ke ${targetMeta.label}. ${targetMeta.hint}`}
          </p>
        </div>
      </div>

      {transitions.length > 0 && (
        <ul aria-label="Ringkasan perubahan" className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
          {transitions.map((t) => (
            <li key={t.from} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <span className="flex flex-wrap items-center gap-2">
                <DestinationStatusBadge status={t.from} />
                <AdminIcon name="arrowRight" className="h-4 w-4 text-muted" />
                <DestinationStatusBadge status={target} />
              </span>
              <span className="font-semibold tabular-nums text-ink">{formatNumber(t.count)}</span>
            </li>
          ))}
        </ul>
      )}

      {changing.length > 1 && (
        <p className="mt-3 text-xs text-muted">
          {changing.slice(0, MAX_NAMES).map((i) => i.name).join(", ")}
          {changing.length > MAX_NAMES && `, dan ${formatNumber(changing.length - MAX_NAMES)} lainnya`}.
        </p>
      )}

      {publishingDrafts > 0 && (
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
          <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          {formatNumber(publishingDrafts)} destinasi DRAFT akan langsung tampil di situs publik tanpa verifikasi.
        </p>
      )}

      {skipped > 0 && changing.length > 0 && (
        <p className="mt-3 flex items-start gap-2 text-xs text-muted">
          <AdminIcon name="info" className="h-4 w-4 shrink-0" />
          {formatNumber(skipped)} destinasi dilewati karena sudah berstatus {targetMeta.label}.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={pending}>
          Batal
        </Button>
        <Button onClick={onConfirm} disabled={pending || changing.length === 0} aria-busy={pending}>
          {pending && <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />}
          {pending
            ? "Menyimpan…"
            : changing.length > 1
              ? `Ya, ubah ${formatNumber(changing.length)} status`
              : "Ya, ubah status"}
        </Button>
      </div>
    </div>
  );
}
