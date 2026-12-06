"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import type { AuditLogListItem } from "@/types/admin";
import { cn } from "@/utils/cn";
import { detailActionLabel, targetLabel } from "./shared";

export interface AuditListProps {
  items: AuditLogListItem[];
  /** Catatan yang rinciannya sedang dimuat */
  loadingId?: string;
  /** Catatan yang panelnya sedang terbuka (penanda baris) */
  activeId?: string;
  disabled?: boolean;
  onView: (item: AuditLogListItem) => void;
}

/** "Lihat rincian" (snapshot) / "Lihat perubahan" (diff) → panel hanya-baca lewat ?log=<id> */
export default function DetailButton({
  item,
  loadingId,
  disabled,
  onView,
  block,
}: Pick<AuditListProps, "loadingId" | "disabled" | "onView"> & { item: AuditLogListItem; block?: boolean }) {
  const loading = loadingId === item.id;
  const label = detailActionLabel(item);
  return (
    <button
      type="button"
      onClick={() => onView(item)}
      disabled={disabled}
      aria-label={`${label}: ${item.summary}, ${targetLabel(item.target)}`}
      aria-busy={loading || undefined}
      aria-haspopup="dialog"
      className={cn(
        "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-sm font-medium text-primary transition-colors",
        "hover:bg-primary-soft active:bg-primary-muted disabled:cursor-wait disabled:opacity-60",
        block ? "h-11 w-full border border-primary-muted sm:w-auto sm:px-4" : "-mx-2 h-9 px-2"
      )}
    >
      {loading && <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />}
      {label}
      {!loading && <AdminIcon name="arrowRight" className="h-4 w-4" />}
    </button>
  );
}
