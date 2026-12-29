"use client";

import { MASTER_LIMITS } from "@/lib/admin-master-data";
import type { DistrictMaster } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import NameEditDialog, { type NameDialogProps } from "./NameEditDialog";
import type { MasterDataActions } from "./types";

/** Ubah nama kecamatan. */
export default function DistrictEditDialog({
  district,
  districts,
  save,
  ...dialog
}: NameDialogProps & { district: DistrictMaster; districts: DistrictMaster[]; save: MasterDataActions["saveDistrict"] }) {
  return (
    <NameEditDialog
      {...dialog}
      item={district}
      others={districts}
      noun="kecamatan"
      limits={MASTER_LIMITS.districtName}
      description={`${formatNumber(district.usageCount)} destinasi terbit berada di kecamatan ini. Nama baru langsung tampil di semuanya.`}
      save={(input) => save({ id: district.id, input })}
    />
  );
}
