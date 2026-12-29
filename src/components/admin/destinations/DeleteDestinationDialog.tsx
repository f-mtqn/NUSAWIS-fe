"use client";

import FormDialog from "@/components/ui/FormDialog";
import type { DestinationListItem } from "@/types/admin";

/** Konfirmasi hapus satu destinasi (soft delete, bisa dipulihkan). */
export default function DeleteDestinationDialog({
  destination,
  open,
  pending,
  failure,
  onClose,
  onConfirm,
}: {
  destination: DestinationListItem;
  open: boolean;
  pending: boolean;
  failure?: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={`Hapus destinasi ${destination.name}?`}
      description="Destinasi hilang dari situs publik dan daftar kelola."
      pending={pending}
      pendingLabel="Menghapus…"
      failure={failure}
      submitLabel="Hapus destinasi"
      submitTone="danger"
      onSubmit={onConfirm}
    >
      <p className="text-sm text-ink">
        Ulasan dan riwayat perubahannya tetap tersimpan. Anda dapat memulihkannya dari bagian Destinasi terhapus; statusnya
        kembali sebagai DRAFT.
      </p>
    </FormDialog>
  );
}
