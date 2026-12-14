"use client";

import { useId } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import type { BusinessProduct } from "@/types/pengusaha";

/** Konfirmasi hapus produk dengan backdrop blur (Dialog bersama). */
export default function DeleteProductDialog({
  open,
  product,
  businessName,
  pending,
  failure,
  onClose,
  onConfirm,
}: {
  open: boolean;
  product: BusinessProduct | null;
  businessName: string;
  pending: boolean;
  failure?: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      describedBy={descriptionId}
      dismissible={!pending}
      className="sm:max-w-md"
    >
      <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 id={titleId} className="text-lg font-semibold tracking-tight text-ink">
            Hapus produk?
          </h2>
          <p id={descriptionId} className="mt-1 text-sm text-muted">
            {product?.name ?? "Produk ini"} akan dihapus dari daftar {businessName}.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          aria-label="Tutup konfirmasi hapus"
          className="-mr-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-slate-100 hover:text-ink disabled:opacity-50"
        >
          <AdminIcon name="close" className="h-5 w-5" />
        </button>
      </header>

      <div className="px-4 py-4 text-sm text-ink sm:px-6">
        <p>Tindakan ini tidak dapat dibatalkan. Produk yang dihapus tidak akan tampil lagi di halaman usaha.</p>
        {failure && (
          <p role="alert" className="mt-3 flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
            <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
            {failure}
          </p>
        )}
      </div>

      <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 px-4 py-3 sm:flex-row sm:justify-end sm:px-6">
        <Button variant="outline" onClick={onClose} disabled={pending}>
          Batal
        </Button>
        <Button
          onClick={onConfirm}
          disabled={pending}
          className="bg-danger hover:bg-danger/90 active:bg-danger"
        >
          {pending && <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />}
          {pending ? "Menghapus…" : "Hapus"}
        </Button>
      </footer>
    </Dialog>
  );
}
