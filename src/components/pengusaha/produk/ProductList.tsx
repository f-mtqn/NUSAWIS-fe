"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import PhotoTile from "@/components/ui/PhotoTile";
import type { BusinessProduct } from "@/types/pengusaha";
import { formatRupiah } from "@/utils/format";

const priceLabel = ({ price }: BusinessProduct) => (price === null ? "Hubungi penjual" : formatRupiah(price));

/** Daftar produk: tabel berbaris kartu di desktop, kartu bertumpuk di mobile. */
export default function ProductList({
  items,
  onEdit,
  onDelete,
}: {
  items: BusinessProduct[];
  onEdit: (product: BusinessProduct) => void;
  onDelete: (product: BusinessProduct) => void;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<AdminIcon name="table" className="h-8 w-8" />}
        title="Belum ada produk atau jasa"
        description="Tambahkan produk pertama agar pengunjung tahu apa yang bisa mereka nikmati."
      />
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2 text-sm">
            <caption className="sr-only">Daftar produk dan jasa</caption>
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted">
                {["Foto", "Nama", "Deskripsi", "Harga", "Aksi"].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="bg-surface px-4 py-3 font-semibold first:rounded-l-lg last:rounded-r-lg"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((product) => (
                <tr key={product.id} className="bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  <td className="rounded-l-xl border-y border-l border-slate-200 px-4 py-3">
                    <PhotoTile
                      src={product.photoUrl}
                      alt={product.name}
                      fallbackLabel={product.name}
                      sizes="64px"
                      className="h-14 w-16 rounded-lg border border-slate-200"
                    />
                  </td>
                  <td className="border-y border-slate-200 px-4 py-3 font-medium text-ink">{product.name}</td>
                  <td className="border-y border-slate-200 whitespace-pre-line break-words px-4 py-3 text-muted">{product.description}</td>
                  <td className="whitespace-nowrap border-y border-slate-200 px-4 py-3 tabular-nums text-ink">
                    {priceLabel(product)}
                  </td>
                  <td className="rounded-r-xl border-y border-r border-slate-200 px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(product)}
                        className="min-h-11 border-primary/40 text-primary hover:border-primary lg:min-h-9"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onDelete(product)}
                        className="min-h-11 hover:border-danger hover:text-danger lg:min-h-9"
                      >
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="space-y-3 md:hidden">
        {items.map((product) => (
          <li key={product.id}>
            <Card className="rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <PhotoTile
                  src={product.photoUrl}
                  alt={product.name}
                  fallbackLabel={product.name}
                  sizes="80px"
                  className="h-16 w-20 shrink-0 rounded-lg border border-slate-200"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{product.name}</p>
                  <p className="mt-0.5 text-sm font-medium text-primary">{priceLabel(product)}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{product.description}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => onEdit(product)} className="flex-1 border-primary/40 text-primary">
                  Edit
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onDelete(product)}
                  className="flex-1 hover:border-danger hover:text-danger"
                >
                  Hapus
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
