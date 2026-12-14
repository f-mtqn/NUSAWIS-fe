import AdminIcon, { type AdminIconName } from "@/components/admin/shell/AdminIcon";
import { BUSINESS_STATUS_META } from "@/components/admin/status";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { BusinessSubmissionStatus } from "@/types/admin";

const ICONS: Record<BusinessSubmissionStatus, AdminIconName> = {
  PENDING: "clock",
  APPROVED: "tick",
  REJECTED: "close",
};

/** Badge status pengajuan usaha dengan ikon + teks (bukan warna saja). */
export default function BusinessStatusBadge({ status }: { status: BusinessSubmissionStatus }) {
  const meta = BUSINESS_STATUS_META[status];
  return (
    <StatusBadge
      label={meta.label}
      tone={meta.tone}
      icon={<AdminIcon name={ICONS[status]} className="h-3 w-3" strokeWidth={2.4} />}
    />
  );
}
