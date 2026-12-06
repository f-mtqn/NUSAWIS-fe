import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export type CellLayout = "table" | "card";

export interface MasterDataColumn<T> {
  key: string;
  header: string;
  cell: (item: T, layout: CellLayout) => ReactNode;
  /** Kolom identitas baris: <th scope="row"> di tabel, judul kartu di mobile */
  primary?: boolean;
  /** Kolom aksi: di mobile tampil sebagai deretan tombol di bawah kartu */
  actions?: boolean;
  /** Lebar/perataan kolom di tabel */
  className?: string;
}

/**
 * Tabel data dasar (≥md) yang berubah menjadi daftar kartu di mobile.
 * Kolom didefinisikan sekali; setiap sel tahu sedang dirender di tabel atau kartu.
 */
export default function MasterDataTable<T extends { id: string }>({
  caption,
  columns,
  items,
}: {
  caption: string;
  columns: MasterDataColumn<T>[];
  items: T[];
}) {
  const primary = columns.find((c) => c.primary) ?? columns[0];
  const details = columns.filter((c) => c !== primary && !c.actions);
  const actions = columns.find((c) => c.actions);

  return (
    <>
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-surface">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("px-4 py-3 font-semibold text-ink", c.className)}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id} className="align-top transition-colors hover:bg-slate-50/80">
                {columns.map((c) =>
                  c === primary ? (
                    <th key={c.key} scope="row" className={cn("px-4 py-3.5 text-left font-normal", c.className)}>
                      {c.cell(item, "table")}
                    </th>
                  ) : (
                    <td key={c.key} className={cn("px-4 py-3.5 text-slate-700", c.className)}>
                      {c.cell(item, "table")}
                    </td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label={caption} className="space-y-3 md:hidden">
        {items.map((item) => (
          <li key={item.id} className="rounded-lg border border-slate-200 bg-white p-4">
            {primary.cell(item, "card")}
            {details.length > 0 && (
              <dl className="mt-3 grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                {details.map((c) => (
                  <div key={c.key} className="contents">
                    <dt className="text-muted">{c.header}</dt>
                    <dd className="min-w-0 text-ink">{c.cell(item, "card")}</dd>
                  </div>
                ))}
              </dl>
            )}
            {actions && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 [&>*]:flex-1">
                {actions.cell(item, "card")}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
