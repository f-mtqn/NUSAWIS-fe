"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

const TITLE_ID = "buang-perubahan-judul";
const DESC_ID = "buang-perubahan-deskripsi";

/** Konfirmasi sebelum meninggalkan form yang punya perubahan belum disimpan. */
export default function DiscardChangesDialog({
  open,
  onStay,
  onDiscard,
}: {
  open: boolean;
  onStay: () => void;
  onDiscard: () => void;
}) {
  return (
    <Dialog open={open} onClose={onStay} labelledBy={TITLE_ID} describedBy={DESC_ID}>
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-warning-soft text-warning">
            <AdminIcon name="alert" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 id={TITLE_ID} className="text-lg font-semibold tracking-tight text-ink">
              Buang perubahan?
            </h2>
            <p id={DESC_ID} className="mt-1 text-sm text-muted">
              Isian yang belum disimpan, termasuk foto baru, akan hilang.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onStay} autoFocus>
            Lanjut mengisi
          </Button>
          <Button onClick={onDiscard} className="bg-danger hover:bg-danger/90 active:bg-danger">
            Buang perubahan
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
