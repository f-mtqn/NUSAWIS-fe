"use client";

import { buildDestinationSearch } from "@/lib/admin-destinations";
import type { CategoryMaster } from "@/types/admin";
import CategoryEditDialog from "./CategoryEditDialog";
import MasterDataListCard from "./MasterDataListCard";
import { useDialogTarget } from "@/components/ui/FormDialog";
import type { MasterDataColumn } from "./MasterDataTable";
import { RowAction, RuleTag, UsageCount, numberWord } from "./shared";
import type { ListControls, MasterDataActions, MasterDataRoutes } from "./types";

/** Tab "Kategori": kategori tetap, hanya namanya yang dapat diubah. */
export default function CategorySection({
  categories,
  controls,
  routes,
  save,
  onSaved,
}: {
  categories: CategoryMaster[];
  controls: ListControls;
  routes: MasterDataRoutes;
  save: MasterDataActions["saveCategory"];
  onSaved: (message: string) => void;
}) {
  const dialog = useDialogTarget<CategoryMaster>();
  // Selalu pakai data terbaru (setelah simpan, props diperbarui oleh refresh)
  const editing = dialog.target ? (categories.find((c) => c.id === dialog.target!.id) ?? dialog.target) : null;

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
      key: "rule",
      header: "Ketentuan",
      cell: () => <RuleTag tone="locked">Kategori tetap · tidak ditambah/dihapus</RuleTag>,
    },
    {
      key: "actions",
      header: "Aksi",
      actions: true,
      className: "whitespace-nowrap text-primary",
      cell: (c, layout) => (
        <RowAction layout={layout} onClick={() => dialog.show(c)} label={`Ubah nama kategori ${c.name}`}>
          Ubah nama
        </RowAction>
      ),
    },
  ];

  return (
    <>
      <MasterDataListCard
        id="kategori"
        title="Kategori destinasi"
        description={`${numberWord(categories.length).replace(/^./, (ch) => ch.toUpperCase())} kategori tetap. Namanya dapat diubah; atributnya dapat ditinjau.`}
        noun="kategori"
        searchPlaceholder="Cari nama kategori"
        items={categories}
        columns={columns}
        controls={controls}
        emptyState={{
          title: "Belum ada kategori",
          description: "Data kategori belum tersedia dari server. Muat ulang halaman beberapa saat lagi.",
        }}
        callout="Mengganti nama kategori langsung berlaku di situs publik. Alamat halamannya (slug) tetap agar tautan lama tidak putus."
      />

      {editing && (
        <CategoryEditDialog
          key={dialog.key}
          category={editing}
          categories={categories}
          open={dialog.open}
          onClose={dialog.hide}
          onSaved={onSaved}
          save={save}
        />
      )}
    </>
  );
}
