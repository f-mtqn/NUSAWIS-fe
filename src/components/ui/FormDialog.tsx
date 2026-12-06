"use client";

import { useId, useState, type ReactNode } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { cn } from "@/utils/cn";

/**
 * Target dialog + kunci remount. Kunci baru setiap kali dibuka (state form bersih),
 * tetapi TIDAK berubah saat ditutup sehingga <dialog> menutup secara native dan
 * fokus kembali ke tombol pemicunya. `initial` = langsung terbuka (mis. dari URL).
 */
export function useDialogTarget<T>(initial?: T | null) {
  const [state, setState] = useState<{ target: T | null; open: boolean; count: number }>(() => ({
    target: initial ?? null,
    open: initial != null,
    count: initial != null ? 1 : 0,
  }));
  return {
    target: state.target,
    open: state.open,
    key: state.count,
    show: (target: T) => setState((s) => ({ target, open: true, count: s.count + 1 })),
    hide: () => setState((s) => ({ ...s, open: false })),
  };
}

/**
 * Kerangka dialog form (dipakai halaman admin): judul, isi bergulir, pesan gagal, dan footer.
 * Bila ada perubahan belum disimpan (`dirty`), menutup dialog meminta konfirmasi
 * di dalam dialog yang sama (tanpa dialog bertumpuk).
 */
export default function FormDialog({
  open,
  onClose,
  title,
  description,
  dirty = false,
  pending = false,
  failure,
  submitLabel,
  pendingLabel = "Menyimpan…",
  submitTone = "primary",
  submitDisabled,
  variant = "modal",
  onSubmit,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  dirty?: boolean;
  pending?: boolean;
  failure?: string;
  submitLabel: string;
  pendingLabel?: string;
  submitTone?: "primary" | "danger";
  submitDisabled?: boolean;
  /** modal = di tengah · drawer = panel sisi kanan (≥sm) */
  variant?: "modal" | "drawer";
  onSubmit: () => void;
  children?: ReactNode;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const close = () => {
    setConfirmDiscard(false);
    onClose();
  };

  const requestClose = () => {
    if (pending) return;
    if (confirmDiscard) setConfirmDiscard(false);
    else if (dirty) setConfirmDiscard(true);
    else close();
  };

  return (
    <Dialog
      open={open}
      onClose={requestClose}
      labelledBy={titleId}
      describedBy={description ? descriptionId : undefined}
      dismissible={!pending}
      variant={variant}
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!pending && !confirmDiscard) onSubmit();
        }}
        className="flex min-h-0 flex-1 flex-col"
      >
        <header className="flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-semibold tracking-tight text-ink">
              {title}
            </h2>
            {description && (
              <div id={descriptionId} className="mt-1 text-sm text-muted">
                {description}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={pending}
            aria-label="Tutup dialog"
            className="-m-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-slate-100 hover:text-ink disabled:opacity-50"
          >
            <AdminIcon name="close" className="h-5 w-5" />
          </button>
        </header>

        {children && <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">{children}</div>}

        {failure && (
          <p role="alert" className="mx-4 mb-3 flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-sm font-medium text-danger sm:mx-6">
            <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
            {failure}
          </p>
        )}

        <footer
          className={cn(
            "flex flex-col-reverse gap-2 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:px-6",
            confirmDiscard && "bg-warning-soft"
          )}
        >
          {confirmDiscard ? (
            <>
              <p role="alert" className="text-sm font-medium text-warning sm:mr-auto">
                Buang perubahan yang belum disimpan?
              </p>
              <Button type="button" variant="outline" autoFocus onClick={() => setConfirmDiscard(false)}>
                Lanjut mengubah
              </Button>
              <Button type="button" onClick={close} className="bg-danger hover:bg-danger/90 active:bg-danger">
                Buang perubahan
              </Button>
            </>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={requestClose} disabled={pending}>
                Batal
              </Button>
              <Button
                type="submit"
                disabled={pending || submitDisabled}
                aria-disabled={pending || undefined}
                className={cn(submitTone === "danger" && "bg-danger hover:bg-danger/90 active:bg-danger")}
              >
                {pending && <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />}
                {pending ? pendingLabel : submitLabel}
              </Button>
            </>
          )}
        </footer>
      </form>
    </Dialog>
  );
}
