"use client";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { cn } from "@/utils/cn";
import { DestinationStatusBadge, UpdatedMeta, isInteractiveTarget, type DestinationRowsProps } from "./shared";

/**
 * Tabel destinasi untuk tablet & desktop (≥md).
 * Tablet: Kecamatan di bawah Kategori dan Diperbarui di bawah Status; desktop (≥lg): kolom sendiri.
 * Bila tetap sempit, tabel menggulir horizontal di dalam wadahnya (bukan halaman).
 */
export default function DestinationTable({
  items,
  selectedIds,
  onToggle,
  onView,
  disabled,
  allOnPage,
  someOnPage,
  onToggleAll,
}: DestinationRowsProps & {
  allOnPage: boolean;
  someOnPage: boolean;
  onToggleAll: (checked: boolean) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[38rem] text-left text-sm">
        <caption className="sr-only">Daftar destinasi. Centang baris untuk memilih, lalu ubah status massal.</caption>
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="w-12 py-1 pl-2">
              <Checkbox
                aria-label="Pilih semua destinasi pada halaman ini"
                checked={allOnPage}
                indeterminate={someOnPage && !allOnPage}
                disabled={disabled || items.length === 0}
                onChange={(e) => onToggleAll(e.target.checked)}
              />
            </th>
            <th scope="col" className="py-3 pr-4">Destinasi</th>
            <th scope="col" className="py-3 pr-4">
              Kategori<span className="lg:hidden"> / Kecamatan</span>
            </th>
            <th scope="col" className="hidden py-3 pr-4 lg:table-cell">Kecamatan</th>
            <th scope="col" className="py-3 pr-4">
              Status<span className="lg:hidden"> / Diperbarui</span>
            </th>
            <th scope="col" className="hidden py-3 pr-4 lg:table-cell">Diperbarui</th>
            <th scope="col" className="py-3 pr-4 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => {
            const selected = selectedIds.has(item.id);
            return (
              <tr
                key={item.id}
                onClick={(e) => !disabled && !isInteractiveTarget(e.target) && onToggle(item, !selected)}
                className={cn(
                  "cursor-pointer transition-colors",
                  selected ? "bg-primary-soft hover:bg-primary-soft" : "hover:bg-slate-50"
                )}
              >
                <td className="py-1 pl-2 align-middle">
                  <Checkbox
                    aria-label={`Pilih ${item.name}`}
                    checked={selected}
                    disabled={disabled}
                    onChange={(e) => onToggle(item, e.target.checked)}
                  />
                </td>
                <th scope="row" className="max-w-64 py-3 pr-4 font-normal">
                  <span className="block truncate font-semibold text-ink">{item.name}</span>
                  <span className="block truncate text-xs text-muted">{item.address}</span>
                </th>
                <td className="py-3 pr-4 text-slate-700">
                  {item.category.name}
                  <span className="block text-xs text-muted lg:hidden">Kec. {item.district.name}</span>
                </td>
                <td className="hidden py-3 pr-4 text-slate-700 lg:table-cell">{item.district.name}</td>
                <td className="py-3 pr-4">
                  <DestinationStatusBadge status={item.status} />
                  <span className="mt-1 block text-xs text-muted lg:hidden">
                    <UpdatedMeta item={item} />
                  </span>
                </td>
                <td className="hidden py-3 pr-4 text-slate-700 lg:table-cell">
                  <UpdatedMeta item={item} />
                </td>
                <td className="py-2 pr-2 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onView(item)}
                    aria-label={`Lihat atau ubah ${item.name}`}
                    className="whitespace-nowrap text-primary hover:bg-primary-soft hover:text-primary-strong"
                  >
                    Lihat / Ubah
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
