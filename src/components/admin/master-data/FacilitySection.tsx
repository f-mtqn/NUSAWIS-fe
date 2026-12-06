"use client";

import { useEffect, useRef, useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { FacilityMaster } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import DeleteFacilityDialog from "./DeleteFacilityDialog";
import FacilityEditDialog from "./FacilityEditDialog";
import { useDialogTarget } from "@/components/ui/FormDialog";
import MasterDataListCard from "./MasterDataListCard";
import type { MasterDataColumn } from "./MasterDataTable";
import { RowAction, RuleTag, UsageCount } from "./shared";
import type { ListControls, MasterDataActions, Notify } from "./types";
import { useMasterDataMutation } from "./useMasterDataMutation";

/**
 * Tab "Fasilitas": tambah, ubah, nonaktifkan, dan hapus.
 * Hapus hanya untuk fasilitas yang belum dipakai; yang masih dipakai cukup dinonaktifkan.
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

  /* ---------- Aktif/nonaktif langsung dari baris ---------- */
  const [togglingId, setTogglingId] = useState<string>();
  const toggle = useMasterDataMutation(
    (text) => notify({ tone: "success", text }),
    (text) => notify({ tone: "error", text })
  );

  const toggleActive = (f: FacilityMaster) => {
    setTogglingId(f.id);
    toggle.run(() => actions.saveFacility({ id: f.id, input: { name: f.name, active: !f.active } }));
  };

  /* ---------- Fokus setelah hapus: tombol pemicunya sudah tidak ada ---------- */
  const focusHeadingOnUpdate = useRef(false);
  useEffect(() => {
    if (!focusHeadingOnUpdate.current) return;
    focusHeadingOnUpdate.current = false;
    document.getElementById("fasilitas-judul")?.focus();
  }, [facilities]);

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
      key: "usage",
      header: "Digunakan",
      className: "whitespace-nowrap",
      cell: (f) => <UsageCount count={f.usageCount} label={`dengan fasilitas ${f.name}`} />,
    },
    {
      key: "status",
      header: "Status",
      cell: (f) => <StatusBadge label={f.active ? "Aktif" : "Nonaktif"} tone={f.active ? "success" : "neutral"} />,
    },
    {
      key: "rule",
      header: "Ketentuan",
      cell: (f) =>
        f.usageCount > 0 ? (
          <RuleTag tone="locked">Hapus tidak tersedia · masih digunakan</RuleTag>
        ) : (
          <RuleTag tone="free">Dapat dihapus · belum digunakan</RuleTag>
        ),
    },
    {
      key: "actions",
      header: "Aksi",
      actions: true,
      className: "whitespace-nowrap",
      cell: (f, layout) => {
        const busy = toggle.pending && togglingId === f.id;
        return (
          <div className={layout === "table" ? "flex flex-wrap gap-x-4" : "contents"}>
            <RowAction layout={layout} onClick={() => editDialog.show(f)} label={`Ubah fasilitas ${f.name}`}>
              Ubah
            </RowAction>
            <RowAction
              layout={layout}
              onClick={() => toggleActive(f)}
              disabled={toggle.pending}
              label={`${f.active ? "Nonaktifkan" : "Aktifkan"} fasilitas ${f.name}`}
            >
              {busy ? "Menyimpan…" : f.active ? "Nonaktifkan" : "Aktifkan"}
            </RowAction>
            <RowAction
              layout={layout}
              tone="danger"
              onClick={() => deleteDialog.show(f)}
              disabled={f.usageCount > 0}
              label={
                f.usageCount > 0
                  ? `Hapus ${f.name} tidak tersedia, masih dipakai ${formatNumber(f.usageCount)} destinasi`
                  : `Hapus fasilitas ${f.name}`
              }
            >
              Hapus
            </RowAction>
          </div>
        );
      },
    },
  ];

  const editing = editDialog.target === null ? null : latest(editDialog.target);
  const deleting = latest(deleteDialog.target);
  const activeCount = facilities.filter((f) => f.active).length;

  return (
    <>
      <MasterDataListCard
        id="fasilitas"
        title="Fasilitas"
        description={`Pilihan fasilitas di Form Destinasi · ${formatNumber(activeCount)} aktif dari ${formatNumber(facilities.length)}.`}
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
        callout="Fasilitas yang masih digunakan tidak dapat dihapus. Nonaktifkan agar tidak muncul lagi di Form Destinasi; destinasi yang sudah memakainya tetap menyimpannya."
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
        <DeleteFacilityDialog
          key={`hapus-${deleteDialog.key}`}
          facility={deleting}
          open={deleteDialog.open}
          onClose={deleteDialog.hide}
          onDeleted={(text) => {
            focusHeadingOnUpdate.current = true;
            notify({ tone: "success", text });
          }}
          remove={actions.deleteFacility}
        />
      )}
    </>
  );
}
