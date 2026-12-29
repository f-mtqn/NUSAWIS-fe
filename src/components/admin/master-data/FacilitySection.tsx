"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import type { FacilityMaster } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import DeleteItemDialog from "./DeleteItemDialog";
import FacilityEditDialog from "./FacilityEditDialog";
import { useDialogTarget } from "@/components/ui/FormDialog";
import MasterDataListCard from "./MasterDataListCard";
import type { MasterDataColumn } from "./MasterDataTable";
import { RowAction } from "./shared";
import type { ListControls, MasterDataActions, Notify } from "./types";
import { useFocusHeadingAfterDelete } from "./useFocusHeadingAfterDelete";

/**
 * Tab "Fasilitas": tambah, ubah, dan hapus pilihan fasilitas.
 * Destinasi menyimpan nama fasilitasnya sendiri, jadi perubahan di sini tidak mengubah data destinasi.
 */
export default function FacilitySection({
  facilities,
  controls,
  actions,
  notify,
}: {
  facilities: FacilityMaster[];
  controls: ListControls;
  actions: Pick<MasterDataActions, "saveFacility" | "deleteFacility">;
  notify: Notify;
}) {
  /** null = tambah baru */
  const editDialog = useDialogTarget<FacilityMaster | null>();
  const deleteDialog = useDialogTarget<FacilityMaster>();
  const latest = (f: FacilityMaster | null) => (f ? (facilities.find((x) => x.id === f.id) ?? f) : null);

  const focusAfterDelete = useFocusHeadingAfterDelete("fasilitas-judul", facilities);

  const columns: MasterDataColumn<FacilityMaster>[] = [
    {
      key: "name",
      header: "Nama fasilitas",
      primary: true,
      cell: (f, layout) => (
        <span className={layout === "card" ? "text-base font-semibold text-ink" : "font-medium text-ink"}>{f.name}</span>
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      actions: true,
      className: "whitespace-nowrap",
      cell: (f, layout) => (
        <div className={layout === "table" ? "flex flex-wrap gap-x-4" : "contents"}>
          <RowAction layout={layout} onClick={() => editDialog.show(f)} label={`Ubah fasilitas ${f.name}`}>
            Ubah
          </RowAction>
          <RowAction layout={layout} tone="danger" onClick={() => deleteDialog.show(f)} label={`Hapus fasilitas ${f.name}`}>
            Hapus
          </RowAction>
        </div>
      ),
    },
  ];

  const editing = editDialog.target === null ? null : latest(editDialog.target);
  const deleting = latest(deleteDialog.target);

  return (
    <>
      <MasterDataListCard
        id="fasilitas"
        title="Fasilitas"
        description={`Pilihan fasilitas di Form Destinasi dan filter pencarian · ${formatNumber(facilities.length)} fasilitas.`}
        headerAction={
          <Button type="button" onClick={() => editDialog.show(null)}>
            <AdminIcon name="plus" className="h-4 w-4" />
            Tambah fasilitas
          </Button>
        }
        noun="fasilitas"
        searchPlaceholder="Cari nama fasilitas"
        items={facilities}
        columns={columns}
        controls={controls}
        emptyState={{
          title: "Belum ada fasilitas",
          description: "Tambahkan fasilitas agar dapat dipilih saat mengisi data destinasi.",
          action: (
            <Button type="button" size="sm" onClick={() => editDialog.show(null)}>
              <AdminIcon name="plus" className="h-4 w-4" />
              Tambah fasilitas
            </Button>
          ),
        }}
        callout="Mengubah atau menghapus pilihan di sini tidak mengubah destinasi yang sudah memakainya. Perbarui destinasinya lewat Form Destinasi."
      />

      {editDialog.key > 0 && (
        <FacilityEditDialog
          key={`ubah-${editDialog.key}`}
          facility={editing}
          facilities={facilities}
          open={editDialog.open}
          onClose={editDialog.hide}
          onSaved={(text) => notify({ tone: "success", text })}
          save={actions.saveFacility}
        />
      )}

      {deleting && (
        <DeleteItemDialog
          key={`hapus-${deleteDialog.key}`}
          item={deleting}
          noun="fasilitas"
          description="Fasilitas hilang dari pilihan Form Destinasi dan filter pencarian. Destinasi yang sudah memakainya tetap menampilkannya."
          open={deleteDialog.open}
          onClose={deleteDialog.hide}
          onDeleted={(text) => {
            focusAfterDelete();
            notify({ tone: "success", text });
          }}
          remove={actions.deleteFacility}
        />
      )}
    </>
  );
}
