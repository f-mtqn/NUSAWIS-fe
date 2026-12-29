"use client";

import { useState } from "react";
import { deleteItineraryAction } from "@/app/(public)/itinerary/actions";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import type { ItineraryListItem } from "@/types/public";
import ItineraryDialogShell from "./ItineraryDialogShell";

export default function DeleteItineraryDialog({
  itinerary,
  onClose,
  onDeleted,
}: {
  itinerary: ItineraryListItem;
  onClose: () => void;
  onDeleted: (message: string) => void;
}) {
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");

  async function handleDelete() {
    setFailure("");
    setPending(true);
    const result = await deleteItineraryAction(itinerary.id).catch(() => null);
    setPending(false);
    if (!result) {
      setFailure("Server tidak merespons. Periksa koneksi lalu coba lagi.");
      return;
    }
    if (result.ok) {
      onDeleted(result.message);
      return;
    }
    setFailure(result.message);
  }

  return (
    <ItineraryDialogShell
      onClose={onClose}
      pending={pending}
      title="Hapus itinerary"
      description="Tindakan ini tidak dapat dibatalkan."
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
            Batal
          </Button>
          <Button
            type="button"
            onClick={handleDelete}
            loading={pending}
            className="bg-danger hover:bg-danger/90 active:bg-danger"
          >
            {pending ? "Menghapus…" : "Hapus itinerary"}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3 rounded-xl border border-danger/20 bg-danger-soft p-4">
        <PublicIcon name="alert" className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
        <div className="text-sm leading-relaxed text-ink">
          <p>
            Hapus <span className="font-semibold">{itinerary.title}</span>?
          </p>
          <p className="mt-1 text-muted">
            Seluruh jadwal, destinasi, dan estimasi budget di dalamnya akan ikut terhapus.
          </p>
        </div>
      </div>

      {failure && (
        <p role="alert" className="mt-3 rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          {failure}
        </p>
      )}
    </ItineraryDialogShell>
  );
}
