"use client";

import { MASTER_LIMITS } from "@/lib/admin-master-data";
import type { FacilityMaster } from "@/types/admin";
import NameEditDialog, { type NameDialogProps } from "./NameEditDialog";
import type { MasterDataActions } from "./types";

/** Tambah (tanpa `facility`) atau ubah nama fasilitas. */
export default function FacilityEditDialog({
  facility,
  facilities,
  save,
  ...dialog
}: NameDialogProps & { facility: FacilityMaster | null; facilities: FacilityMaster[]; save: MasterDataActions["saveFacility"] }) {
  const { min, max } = MASTER_LIMITS.facilityName;
  return (
    <NameEditDialog
      {...dialog}
      item={facility}
      others={facilities}
      noun="fasilitas"
      limits={MASTER_LIMITS.facilityName}
      description={
        facility
          ? "Destinasi yang sudah memakai fasilitas ini tetap menampilkan nama lama sampai datanya diperbarui."
          : "Fasilitas baru langsung dapat dipilih di Form Destinasi dan filter pencarian."
      }
      hint={`${min}–${max} karakter, mis. "Ruang laktasi".`}
      save={(input) => save({ id: facility?.id, input })}
    />
  );
}
