"use client";

import { buildDestinationSearch } from "@/lib/admin-destinations";
import type { CategoryMaster } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import CategoryEditDialog from "./CategoryEditDialog";
import MasterDataListCard from "./MasterDataListCard";
import { useDialogTarget } from "@/components/ui/FormDialog";
import type { MasterDataColumn } from "./MasterDataTable";
import { RowAction, RuleTag, UsageCount, numberWord } from "./shared";
import type { ListControls, MasterDataActions, MasterDataRoutes } from "./types";

/** Tab "Kategori": enam kategori tetap, hanya deskripsi yang dapat diubah. */
export default function CategorySection({
  categories,
  totalDestinations,
  controls,
  routes,
  save,
  onSaved,
}: {
  categories: CategoryMaster[];
  totalDestinations: number;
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
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">{c.description}</p>
        </div>
      ),
    },
    {
      key: "usage",
      header: "Digunakan",
      className: "whitespace-nowrap",
      cell: (c) => (
        <UsageCount
          count={c.usageCount}
          label={`berkategori ${c.name}`}
          href={`${routes.destinations}${buildDestinationSearch({ query: { categoryId: c.id } })}`}
        />
      ),
    },
    {
      key: "rule",
      header: "Ketentuan",
      cell: (c) =>
        c.usageCount > 0 ? (
          <RuleTag tone="locked">Hapus tidak tersedia · masih digunakan</RuleTag>
        ) : (
          <RuleTag tone="locked">Hapus tidak tersedia · kategori tetap</RuleTag>
        ),
    },
    {
      key: "actions",
      header: "Aksi",
      actions: true,
      className: "whitespace-nowrap text-primary",
      cell: (c, layout) => (
        <RowAction layout={layout} onClick={() => dialog.show(c)} label={`Ubah deskripsi ${c.name}`}>
          Ubah deskripsi
        </RowAction>
      ),
    },
  ];

  return (
    <>
      <MasterDataListCard
        id="kategori"
        title="Kategori destinasi"
        description={`${numberWord(categories.length).replace(/^./, (ch) => ch.toUpperCase())} kategori tetap. Nama kategori tidak ditambah atau dihapus. Deskripsi dan atribut dapat ditinjau.`}
        noun="kategori"
        searchPlaceholder="Cari nama kategori"
        items={categories}
        columns={columns}
        controls={controls}
        emptyState={{
          title: "Belum ada kategori",
          description: "Data kategori belum tersedia dari server. Muat ulang halaman beberapa saat lagi.",
        }}
        callout={
          <>
            Kategori yang masih digunakan tidak dapat dihapus. Seluruh{" "}
            <strong className="font-semibold">{formatNumber(totalDestinations)} destinasi</strong> memakai salah satu dari{" "}
            {numberWord(categories.length)} kategori di atas.
          </>
        }
      />

      {editing && (
        <CategoryEditDialog
          key={dialog.key}
          category={editing}
          open={dialog.open}
          onClose={dialog.hide}
          onSaved={onSaved}
          save={save}
        />
      )}
    </>
  );
}
