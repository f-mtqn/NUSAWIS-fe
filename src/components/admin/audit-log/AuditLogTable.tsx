"use client";

import { cn } from "@/utils/cn";
import DetailButton, { type AuditListProps } from "./DetailButton";
import { ActionBadge, EntityBadge, RoleTag, WibTime } from "./shared";

/** Tabel catatan aktivitas (≥lg). Kolom terakhir "Rincian" agar header tidak kembar dengan "Aksi". */
export default function AuditLogTable({ items, loadingId, activeId, disabled, onView }: AuditListProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <table className="w-full table-fixed text-left text-sm">
        <caption className="sr-only">
          Catatan aktivitas: waktu dalam WIB, entitas yang diubah, aksi, pelaku, dan tautan rincian. Hanya-baca.
        </caption>
        <colgroup>
          <col className="w-[16%]" />
          <col className="w-[26%]" />
          <col className="w-[24%]" />
          <col className="w-[18%]" />
          <col className="w-[16%]" />
        </colgroup>
        <thead className="bg-surface">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold text-ink">Waktu (WIB)</th>
            <th scope="col" className="px-4 py-3 font-semibold text-ink">Entitas</th>
            <th scope="col" className="px-4 py-3 font-semibold text-ink">Aksi</th>
            <th scope="col" className="px-4 py-3 font-semibold text-ink">Pelaku</th>
            <th scope="col" className="px-4 py-3 font-semibold text-ink">Rincian</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <tr
              key={item.id}
              className={cn("align-top transition-colors hover:bg-slate-50/80", activeId === item.id && "bg-primary-soft/60")}
            >
              <td className="px-4 py-3">
                <WibTime value={item.occurredAt} />
              </td>
              <th scope="row" className="px-4 py-3 text-left font-normal">
                <EntityBadge type={item.target.type} />
                <span className="mt-0.5 block break-words font-medium text-ink">{item.target.name}</span>
                {item.target.subtype && <span className="block text-xs text-muted">{item.target.subtype}</span>}
              </th>
              <td className="px-4 py-3">
                <span className="block break-words text-ink">{item.summary}</span>
                <ActionBadge action={item.action} className="mt-1" />
              </td>
              <td className="px-4 py-3">
                <span className="block truncate text-ink">{item.actor.name}</span>
                <RoleTag role={item.actor.role} className="mt-1" />
              </td>
              <td className="px-4 py-2.5">
                <DetailButton item={item} loadingId={loadingId} disabled={disabled} onView={onView} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
