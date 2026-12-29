"use client";

import { useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import type { DestinationListItem } from "@/types/admin";
import { formatNumber } from "@/utils/format";

export default function DeletedDestinations({
  items,
  pending,
  onRestore,
}: {
  items: DestinationListItem[];
  pending: boolean;
  onRestore: (destination: DestinationListItem) => void;
}) {
  const [restoringId, setRestoringId] = useState<string>();

  return (
    <SectionCard
      id="destinasi-terhapus"
      title="Destinasi terhapus"
      description={`${formatNumber(items.length)} destinasi tidak tampil di situs publik. Setelah dipulihkan, statusnya DRAFT.`}
    >
      <ul className="divide-y divide-slate-100">
        {items.map((item) => {
          const restoring = pending && restoringId === item.id;
          return (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{item.name}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {item.category.name} · Kec. {item.district.name}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={restoring}
                disabled={pending}
                aria-label={`Pulihkan ${item.name}`}
                onClick={() => {
                  setRestoringId(item.id);
                  onRestore(item);
                }}
              >
                {!restoring && <AdminIcon name="refresh" className="h-4 w-4" />}
                {restoring ? "Memulihkan…" : "Pulihkan"}
              </Button>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}
