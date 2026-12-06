"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import type { AuditLogDetail } from "@/types/admin";
import { formatDateTimeWib } from "@/utils/format";
import AuditDiffView from "./AuditDiffView";
import AuditSnapshotView from "./AuditSnapshotView";
import {
  ActionBadge,
  EntityBadge,
  MetaRow,
  RoleTag,
  SOURCE_LABELS,
  TARGET_LINK_LABELS,
  auditTargetHref,
} from "./shared";
import type { AuditLogRoutes } from "./types";

const TITLE_ID = "rincian-catatan-judul";
const DESC_ID = "rincian-catatan-hanya-baca";

/**
 * Panel rincian catatan audit (drawer kanan ≥sm, bottom sheet di mobile).
 * SEPENUHNYA HANYA-BACA: tidak ada kontrol ubah/hapus; satu-satunya aksi adalah
 * membuka data sasaran di modul lain, menyalin tautan catatan, dan menutup panel.
 */
export default function AuditLogDetailDrawer({
  log,
  open,
  routes,
  shareHref,
  onClose,
}: {
  log: AuditLogDetail | null;
  open: boolean;
  routes: AuditLogRoutes;
  /** Path relatif yang membuka catatan ini (?log=<id>) */
  shareHref: string;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open && log !== null}
      onClose={onClose}
      labelledBy={TITLE_ID}
      describedBy={DESC_ID}
      variant="drawer"
      className="sm:max-w-xl"
    >
      {log && <DrawerBody key={log.id} log={log} routes={routes} shareHref={shareHref} onClose={onClose} />}
    </Dialog>
  );
}

function DrawerBody({
  log,
  routes,
  shareHref,
  onClose,
}: {
  log: AuditLogDetail;
  routes: AuditLogRoutes;
  shareHref: string;
  onClose: () => void;
}) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const targetHref = auditTargetHref(log.target, routes);
  const isDiff = log.detailKind === "diff";
  const noteLabel = log.target.type === "BUSINESS" && log.action === "VERIFY" ? "Alasan penolakan" : "Keterangan";

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = setTimeout(() => setCopyState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [copyState]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(new URL(shareHref, window.location.origin).toString());
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {isDiff ? "Rincian perubahan" : "Rincian catatan"} · <span className="font-mono normal-case">{log.id}</span>
          </p>
          <h2 id={TITLE_ID} className="mt-1 break-words text-xl font-semibold tracking-tight text-ink">
            {log.summary}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <ActionBadge action={log.action} />
            <EntityBadge type={log.target.type} />
            <span className="min-w-0 break-words font-medium text-ink">{log.target.name}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel rincian"
          className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink"
        >
          <AdminIcon name="close" className="h-5 w-5" />
        </button>
      </header>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-5 sm:px-6">
        <p
          id={DESC_ID}
          className="flex items-start gap-2 rounded-lg bg-surface px-3 py-2.5 text-xs text-slate-700 ring-1 ring-inset ring-slate-200"
        >
          <AdminIcon name="lock" className="mt-px h-4 w-4 shrink-0 text-primary" />
          Catatan ini dibuat otomatis oleh sistem dan hanya dapat dibaca. Isinya tidak dapat diubah atau dihapus.
        </p>

        <section aria-labelledby="rincian-meta-judul">
          <h3 id="rincian-meta-judul" className="sr-only">
            Informasi catatan
          </h3>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
            <MetaRow label="Waktu (WIB)">
              <time dateTime={log.occurredAt} className="tabular-nums">
                {formatDateTimeWib(log.occurredAt)}
              </time>
            </MetaRow>
            <MetaRow label="Pelaku">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="font-medium">{log.actor.name}</span>
                <RoleTag role={log.actor.role} />
              </span>
              <span className="mt-0.5 block break-all text-xs text-muted">{log.actor.email}</span>
            </MetaRow>
            <MetaRow label="Sasaran">
              <span className="block break-words font-medium">{log.target.name}</span>
              <span className="block text-xs text-muted">
                {log.target.subtype ? `Data dasar · ${log.target.subtype}` : <EntityBadge type={log.target.type} />}
                <span aria-hidden="true"> · </span>
                <span className="font-mono">{log.target.id}</span>
              </span>
            </MetaRow>
            <MetaRow label="Sumber">{SOURCE_LABELS[log.source]}</MetaRow>
          </dl>
        </section>

        {log.note && (
          <section aria-labelledby="rincian-catatan-keterangan" className="rounded-lg border border-warning/30 bg-warning-soft px-4 py-3">
            <h3 id="rincian-catatan-keterangan" className="text-xs font-semibold uppercase tracking-wide text-warning">
              {noteLabel}
            </h3>
            <p className="mt-1 whitespace-pre-line break-words text-sm text-ink">{log.note}</p>
          </section>
        )}

        {log.detailKind === "diff" ? <AuditDiffView changes={log.changes} /> : <AuditSnapshotView fields={log.fields} />}
      </div>

      {/* Mobile: tautan sasaran di atas, Salin & Tutup berdampingan agar ruang perbandingan tetap lega */}
      <footer className="grid grid-cols-2 gap-2 border-t border-slate-100 px-4 py-3 sm:flex sm:flex-wrap sm:items-center sm:px-6">
        {targetHref && (
          <Link
            href={targetHref}
            className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-primary hover:underline sm:mr-auto lg:min-h-9"
          >
            {TARGET_LINK_LABELS[log.target.type]}
            <AdminIcon name="arrowRight" className="h-4 w-4" />
          </Link>
        )}
        <span aria-live="polite" className="col-span-2 text-center text-xs text-muted empty:hidden sm:text-right">
          {copyState === "copied" ? "Tautan catatan disalin." : copyState === "failed" ? "Tautan gagal disalin. Salin dari bilah alamat." : ""}
        </span>
        <Button type="button" variant="outline" onClick={copyLink} className="lg:h-10">
          <AdminIcon name={copyState === "copied" ? "tick" : "copy"} className="h-4 w-4" />
          {copyState === "copied" ? "Disalin" : "Salin tautan"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose} className="lg:h-10">
          Tutup
        </Button>
      </footer>
    </div>
  );
}
