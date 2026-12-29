import { DESTINATION_STATUS_META } from "@/components/admin/status";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CROWD_LEVEL_META } from "@/lib/admin-master-data";
import type { DestinationCrowd, DestinationListItem, DestinationStatus } from "@/types/admin";
import { formatNumber } from "@/utils/format";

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

/** "42 / 200 · Sepi": pengunjung di dalam saat ini terhadap kapasitas. */
export function CrowdMeta({ crowd }: { crowd: DestinationCrowd }) {
  const { currentVisitors, capacity, level } = crowd;
  return (
    <span className="whitespace-nowrap tabular-nums">
      {formatNumber(currentVisitors)}
      {capacity === null ? " orang" : ` / ${formatNumber(capacity)}`}
      <span className="text-muted"> · {level ? CROWD_LEVEL_META[level].label : "kapasitas kosong"}</span>
    </span>
  );
}

/** Klik baris/kartu memilih baris, kecuali bila yang diklik elemen interaktif. */
export function isInteractiveTarget(target: EventTarget) {
  return target instanceof Element && Boolean(target.closest("a, button, input, select, label, textarea"));
}
