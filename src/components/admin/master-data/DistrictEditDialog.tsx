"use client";

import { MASTER_LIMITS } from "@/lib/admin-master-data";
import type { DistrictMaster } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import NameEditDialog, { type NameDialogProps } from "./NameEditDialog";
import type { MasterDataActions } from "./types";

/** Tambah (tanpa `district`) atau ubah nama kecamatan. */
export default function DistrictEditDialog({
  district,
  districts,
  save,
  ...dialog
}: NameDialogProps & { district: DistrictMaster | null; districts: DistrictMaster[]; save: MasterDataActions["saveDistrict"] }) {
  return (
    <NameEditDialog
      {...dialog}
      item={district}
      others={districts}
      noun="kecamatan"
      limits={MASTER_LIMITS.districtName}
      description={
        district
          ? `${formatNumber(district.usageCount)} destinasi terbit berada di kecamatan ini. Nama baru langsung tampil di semuanya.`
          : "Kecamatan baru langsung dapat dipilih di Form Destinasi dan filter pencarian."
      }
      save={(input) => save({ id: district?.id, input })}
    />
  );
}
