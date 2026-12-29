"use client";

import { buildDestinationSearch } from "@/lib/admin-destinations";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import type { CategoryMaster } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import CategoryEditDialog from "./CategoryEditDialog";
import DeleteItemDialog from "./DeleteItemDialog";
import MasterDataListCard from "./MasterDataListCard";
import { useDialogTarget } from "@/components/ui/FormDialog";
import type { MasterDataColumn } from "./MasterDataTable";
import { RowAction, UsageCount } from "./shared";
import type { ListControls, MasterDataActions, MasterDataRoutes, Notify } from "./types";
import { useFocusHeadingAfterDelete } from "./useFocusHeadingAfterDelete";

/** Tab "Kategori": tambah, ubah nama, dan hapus kategori yang tidak dipakai. */
export default function CategorySection({
  categories,
  controls,
  routes,
  actions,
  notify,
}: {
  categories: CategoryMaster[];
  controls: ListControls;
  routes: MasterDataRoutes;
  actions: Pick<MasterDataActions, "saveCategory" | "deleteCategory">;
  notify: Notify;
}) {
  /** null = tambah baru */
  const dialog = useDialogTarget<CategoryMaster | null>();
  const deleteDialog = useDialogTarget<CategoryMaster>();
  // Selalu pakai data terbaru (setelah simpan, props diperbarui oleh refresh)
  const latest = (c: CategoryMaster | null) => (c ? (categories.find((x) => x.id === c.id) ?? c) : null);
  const editing = latest(dialog.target);
  const deleting = latest(deleteDialog.target);
  const focusAfterDelete = useFocusHeadingAfterDelete("kategori-judul", categories);

  const columns: MasterDataColumn<CategoryMaster>[] = [
    {
      key: "name",
      header: "Nama kategori",
      primary: true,
      className: "md:w-[38%]",
      cell: (c, layout) => (
        <div className="min-w-0">
          <span className={layout === "card" ? "text-base font-semibold text-ink" : "font-medium text-ink"}>{c.name}</span>
          <p className="mt-0.5 font-mono text-xs text-muted">{c.slug}</p>
        </div>
      ),
    },
    {
      key: "usage",
      header: "Destinasi terbit",
      className: "whitespace-nowrap",
      cell: (c) => (
        <UsageCount
          count={c.usageCount}
          label={`berkategori ${c.name}`}
          href={`${routes.destinations}${buildDestinationSearch({ query: { categoryId: c.id, status: "PUBLISHED" } })}`}
        />
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      actions: true,
      className: "whitespace-nowrap text-primary",
      cell: (c, layout) => (
        <div className={layout === "table" ? "flex flex-wrap gap-x-4" : "contents"}>
          <RowAction layout={layout} onClick={() => dialog.show(c)} label={`Ubah nama kategori ${c.name}`}>
            Ubah nama
          </RowAction>
          <RowAction layout={layout} tone="danger" onClick={() => deleteDialog.show(c)} label={`Hapus kategori ${c.name}`}>
            Hapus
          </RowAction>
        </div>
      ),
    },
  ];

  return (
    <>
      <MasterDataListCard
        id="kategori"
        title="Kategori destinasi"
        description={`${formatNumber(categories.length)} kategori. Yang masih dipakai destinasi atau usaha tidak bisa dihapus.`}
        headerAction={
          <Button type="button" onClick={() => dialog.show(null)}>
            <AdminIcon name="plus" className="h-4 w-4" />
            Tambah kategori
          </Button>
        }
        noun="kategori"
        searchPlaceholder="Cari nama kategori"
        items={categories}
        columns={columns}
        controls={controls}
        emptyState={{
          title: "Belum ada kategori",
          description: "Tambahkan kategori agar dapat dipilih saat mengisi data destinasi.",
        }}
        callout="Mengganti nama kategori langsung berlaku di situs publik. Alamat halamannya (slug) tetap agar tautan lama tidak putus."
      />

      {dialog.key > 0 && (
        <CategoryEditDialog
          key={dialog.key}
          category={editing}
          categories={categories}
          open={dialog.open}
          onClose={dialog.hide}
          onSaved={(text) => notify({ tone: "success", text })}
          save={actions.saveCategory}
        />
      )}

      {deleting && (
        <DeleteItemDialog
          key={`hapus-${deleteDialog.key}`}
          item={deleting}
          noun="kategori"
          description="Kategori yang masih dipakai destinasi atau usaha tidak bisa dihapus. Pindahkan dulu pemakainya ke kategori lain."
          open={deleteDialog.open}
          onClose={deleteDialog.hide}
          onDeleted={(text) => {
            focusAfterDelete();
            notify({ tone: "success", text });
          }}
          remove={actions.deleteCategory}
        />
      )}
    </>
  );
}
