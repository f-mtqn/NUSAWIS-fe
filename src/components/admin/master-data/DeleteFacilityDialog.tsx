"use client";

import type { FacilityMaster } from "@/types/admin";
import FormDialog from "@/components/ui/FormDialog";
import type { MasterDataActions } from "./types";
import { useMasterDataMutation } from "./useMasterDataMutation";

/** Konfirmasi hapus pilihan fasilitas. */
export default function DeleteFacilityDialog({
  facility,
  open,
  onClose,
  onDeleted,
  remove,
}: {
  facility: FacilityMaster;
  open: boolean;
  onClose: () => void;
  onDeleted: (message: string) => void;
  remove: MasterDataActions["deleteFacility"];
}) {
  const mutation = useMasterDataMutation((message) => {
    onClose();
    onDeleted(message);
  });

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={`Hapus fasilitas ${facility.name}?`}
      description="Fasilitas hilang dari pilihan Form Destinasi dan filter pencarian. Destinasi yang sudah memakainya tetap menampilkannya."
      pending={mutation.pending}
      pendingLabel="Menghapus…"
      failure={mutation.failure}
      submitLabel="Hapus fasilitas"
      submitTone="danger"
      onSubmit={() => mutation.run(() => remove({ id: facility.id }))}
    />
  );
}
