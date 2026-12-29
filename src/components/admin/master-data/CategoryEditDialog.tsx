"use client";

import { MASTER_LIMITS } from "@/lib/admin-master-data";
import type { CategoryMaster } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import NameEditDialog, { type NameDialogProps } from "./NameEditDialog";
import type { MasterDataActions } from "./types";

/** Tambah (tanpa `category`) atau ubah nama kategori. Alamat halaman (slug) & atribut form tidak ikut berubah. */
export default function CategoryEditDialog({
  category,
  categories,
  save,
  ...dialog
}: NameDialogProps & { category: CategoryMaster | null; categories: CategoryMaster[]; save: MasterDataActions["saveCategory"] }) {
  return (
    <NameEditDialog
      {...dialog}
      item={category}
      others={categories}
      noun="kategori"
      limits={MASTER_LIMITS.categoryName}
      description={
        category
          ? `Digunakan oleh ${formatNumber(category.usageCount)} destinasi terbit. Nama baru langsung tampil di situs publik.`
          : "Kategori baru langsung dapat dipilih di Form Destinasi dan filter pencarian. Alamat halamannya dibuat dari nama ini."
      }
      save={(input) => save({ id: category?.id, input })}
    >
      {category && <CategoryAttributes labels={category.attributeLabels} />}
    </NameEditDialog>
  );
}

function CategoryAttributes({ labels }: { labels: string[] }) {
  return (
      <section aria-labelledby="kategori-atribut-judul" className="rounded-lg border border-slate-200 bg-surface p-4">
        <h3 id="kategori-atribut-judul" className="text-sm font-semibold text-ink">
          Atribut di Form Destinasi
        </h3>
        <p className="mt-0.5 text-xs text-muted">Hanya-baca. Atribut mengikuti skema kategori yang dikelola tim pengembang.</p>
        {labels.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {labels.map((label) => (
              <li key={label} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                {label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted">Kategori ini belum memiliki atribut khusus.</p>
        )}
      </section>
  );
}
