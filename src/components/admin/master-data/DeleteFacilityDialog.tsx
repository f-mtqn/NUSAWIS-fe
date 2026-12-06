"use client";

import type { FacilityMaster } from "@/types/admin";
import MasterDataDialog from "./MasterDataDialog";
import type { MasterDataActions } from "./types";
import { useMasterDataMutation } from "./useMasterDataMutation";

/** Konfirmasi hapus fasilitas yang tidak dipakai destinasi mana pun. */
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
    <MasterDataDialog
      open={open}
      onClose={onClose}
      title={`Hapus fasilitas ${facility.name}?`}
      description="Fasilitas akan hilang dari daftar dan dari pilihan Form Destinasi. Tindakan ini tidak dapat dibatalkan."
      pending={mutation.pending}
      pendingLabel="Menghapus…"
      failure={mutation.failure}
      submitLabel="Hapus fasilitas"
      submitTone="danger"
      onSubmit={() => mutation.run(() => remove({ id: facility.id }))}
    />
  );
}
