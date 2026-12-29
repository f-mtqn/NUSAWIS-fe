"use client";

import { buildDestinationSearch } from "@/lib/admin-destinations";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import type { DistrictMaster } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import DistrictEditDialog from "./DistrictEditDialog";
import { useDialogTarget } from "@/components/ui/FormDialog";
import DeleteItemDialog from "./DeleteItemDialog";
import MasterDataListCard from "./MasterDataListCard";
import type { MasterDataColumn } from "./MasterDataTable";
import { RowAction, UsageCount } from "./shared";
import type { ListControls, MasterDataActions, MasterDataRoutes, Notify } from "./types";
import { useFocusHeadingAfterDelete } from "./useFocusHeadingAfterDelete";

/** Tab "Kecamatan": tambah, ubah nama, dan hapus kecamatan yang tidak dipakai. */
export default function DistrictSection({
  districts,
  controls,
  routes,
  actions,
  notify,
}: {
  districts: DistrictMaster[];
  controls: ListControls;
  routes: MasterDataRoutes;
  actions: Pick<MasterDataActions, "saveDistrict" | "deleteDistrict">;
  notify: Notify;
}) {
  /** null = tambah baru */
  const dialog = useDialogTarget<DistrictMaster | null>();
  const deleteDialog = useDialogTarget<DistrictMaster>();
  const latest = (d: DistrictMaster | null) => (d ? (districts.find((x) => x.id === d.id) ?? d) : null);
  const editing = latest(dialog.target);
  const deleting = latest(deleteDialog.target);
  const focusAfterDelete = useFocusHeadingAfterDelete("kecamatan-judul", districts);

  const columns: MasterDataColumn<DistrictMaster>[] = [
    {
      key: "name",
      header: "Nama kecamatan",
      primary: true,
      cell: (d, layout) => (
        <span className={layout === "card" ? "text-base font-semibold text-ink" : "font-medium text-ink"}>{d.name}</span>
      ),
    },
    {
      key: "usage",
      header: "Destinasi terbit",
      className: "whitespace-nowrap",
      cell: (d) => (
        <UsageCount
          count={d.usageCount}
          label={`di Kecamatan ${d.name}`}
          href={`${routes.destinations}${buildDestinationSearch({ query: { districtId: d.id, status: "PUBLISHED" } })}`}
        />
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      actions: true,
      className: "whitespace-nowrap",
      cell: (d, layout) => (
        <div className={layout === "table" ? "flex flex-wrap gap-x-4" : "contents"}>
          <RowAction layout={layout} onClick={() => dialog.show(d)} label={`Ubah Kecamatan ${d.name}`}>
            Ubah
          </RowAction>
          <RowAction layout={layout} tone="danger" onClick={() => deleteDialog.show(d)} label={`Hapus Kecamatan ${d.name}`}>
            Hapus
          </RowAction>
        </div>
      ),
    },
  ];

  return (
    <>
      <MasterDataListCard
        id="kecamatan"
        title="Kecamatan"
        description={`${formatNumber(districts.length)} kecamatan di Kabupaten ABC. Yang masih dipakai destinasi tidak bisa dihapus.`}
        headerAction={
          <Button type="button" onClick={() => dialog.show(null)}>
            <AdminIcon name="plus" className="h-4 w-4" />
            Tambah kecamatan
          </Button>
        }
        noun="kecamatan"
        searchPlaceholder="Cari nama kecamatan"
        items={districts}
        columns={columns}
        controls={controls}
        emptyState={{
          title: "Belum ada kecamatan",
          description: "Tambahkan kecamatan agar dapat dipilih saat mengisi data destinasi.",
        }}
        callout="Mengganti nama kecamatan langsung berlaku di semua destinasi yang berada di sana. Teks alamat destinasi tidak ikut berubah."
      />

      {dialog.key > 0 && (
        <DistrictEditDialog
          key={dialog.key}
          district={editing}
          districts={districts}
          open={dialog.open}
          onClose={dialog.hide}
          onSaved={(text) => notify({ tone: "success", text })}
          save={actions.saveDistrict}
        />
      )}

      {deleting && (
        <DeleteItemDialog
          key={`hapus-${deleteDialog.key}`}
          item={deleting}
          noun="kecamatan"
          description="Kecamatan yang masih dipakai destinasi tidak bisa dihapus. Pindahkan dulu pemakainya ke kecamatan lain."
          open={deleteDialog.open}
          onClose={deleteDialog.hide}
          onDeleted={(text) => {
            focusAfterDelete();
            notify({ tone: "success", text });
          }}
          remove={actions.deleteDistrict}
        />
      )}
    </>
  );
}
