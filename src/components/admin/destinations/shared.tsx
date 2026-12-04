import { DESTINATION_STATUS_META } from "@/components/admin/status";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { DestinationListItem, DestinationStatus } from "@/types/admin";
import { formatDateTimeWib, formatDayMonth } from "@/utils/format";

/** Props bersama tabel (tablet/desktop) dan daftar kartu (mobile). */
export interface DestinationRowsProps {
  items: DestinationListItem[];
  selectedIds: ReadonlySet<string>;
  onToggle: (item: DestinationListItem, checked: boolean) => void;
  onView: (item: DestinationListItem) => void;
  disabled?: boolean;
}

export function DestinationStatusBadge({ status }: { status: DestinationStatus }) {
  const meta = DESTINATION_STATUS_META[status];
  return <StatusBadge label={meta.label} tone={meta.tone} />;
}

/** "Sinta · 26 Okt" — tanggal lengkap pada tooltip & untuk pembaca layar. */
export function UpdatedMeta({ item }: { item: DestinationListItem }) {
  return (
    <time dateTime={item.updatedAt} title={formatDateTimeWib(item.updatedAt)} className="whitespace-nowrap">
      {item.updatedBy.name} · {formatDayMonth(item.updatedAt)}
    </time>
  );
}

/** Klik baris/kartu memilih baris, kecuali bila yang diklik elemen interaktif. */
export function isInteractiveTarget(target: EventTarget) {
  return target instanceof Element && Boolean(target.closest("a, button, input, select, label, textarea"));
}
