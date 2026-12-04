"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { cn } from "@/utils/cn";
import { DestinationStatusBadge, UpdatedMeta, isInteractiveTarget, type DestinationRowsProps } from "./shared";

/** Daftar kartu destinasi untuk mobile (<md). */
export default function DestinationCardList({ items, selectedIds, onToggle, onView, disabled }: DestinationRowsProps) {
  return (
    <ul aria-label="Daftar destinasi" className="space-y-2">
      {items.map((item) => {
        const selected = selectedIds.has(item.id);
        return (
          <li key={item.id}>
            <article
              aria-label={item.name}
              onClick={(e) => !disabled && !isInteractiveTarget(e.target) && onToggle(item, !selected)}
              className={cn(
                "flex gap-1 rounded-xl border p-2 pr-3 transition-colors",
                selected ? "border-primary/40 bg-primary-soft" : "border-slate-200 bg-white"
              )}
            >
              <Checkbox
                aria-label={`Pilih ${item.name}`}
                checked={selected}
                disabled={disabled}
                onChange={(e) => onToggle(item, e.target.checked)}
                wrapperClassName="shrink-0 self-start"
              />
              <div className="min-w-0 flex-1 py-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="min-w-0 font-semibold leading-snug text-ink">{item.name}</h3>
                  <DestinationStatusBadge status={item.status} />
                </div>
                <p className="mt-1 text-sm text-slate-700">
                  {item.category.name} · Kec. {item.district.name}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">{item.address}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-xs text-muted">
                    Diperbarui <UpdatedMeta item={item} />
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onView(item)}
                    aria-label={`Lihat atau ubah ${item.name}`}
                    className="shrink-0 text-primary"
                  >
                    Lihat / Ubah
                    <AdminIcon name="arrowRight" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
