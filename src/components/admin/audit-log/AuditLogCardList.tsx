"use client";

import { cn } from "@/utils/cn";
import DetailButton, { type AuditListProps } from "./DetailButton";
import { ActionBadge, EntityBadge, RoleTag, WibTime } from "./shared";

/**
 * Daftar kartu (<lg). Mobile: bertumpuk dengan tombol penuh lebar.
 * Tablet (≥sm): baris horizontal — waktu | isi | tombol.
 */
export default function AuditLogCardList({ items, loadingId, activeId, disabled, onView }: AuditListProps) {
  return (
    <ul aria-label="Catatan aktivitas" className="grid gap-3">
      {items.map((item) => (
        <li
          key={item.id}
          className={cn(
            "grid gap-3 rounded-lg border bg-white p-4 sm:grid-cols-[6.5rem_minmax(0,1fr)_auto] sm:items-start sm:gap-4",
            activeId === item.id ? "border-primary-muted bg-primary-soft/40" : "border-slate-200"
          )}
        >
          <div className="flex items-center justify-between gap-3 sm:block">
            <WibTime value={item.occurredAt} className="text-sm sm:order-none" />
            <ActionBadge action={item.action} className="sm:hidden" />
          </div>

          <div className="min-w-0">
            <EntityBadge type={item.target.type} />
            <h3 className="mt-0.5 break-words font-medium text-ink">
              {item.target.name}
              {item.target.subtype && <span className="font-normal text-muted"> · {item.target.subtype}</span>}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-700">
              {item.summary}
              <ActionBadge action={item.action} className="hidden sm:inline-flex" />
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-slate-700">
              <span className="text-muted">oleh</span>
              <span className="font-medium text-ink">{item.actor.name}</span>
              <RoleTag role={item.actor.role} />
            </p>
          </div>

          <div className="sm:self-center">
            <DetailButton item={item} loadingId={loadingId} disabled={disabled} onView={onView} block />
          </div>
        </li>
      ))}
    </ul>
  );
}
