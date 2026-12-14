import AdminIcon from "@/components/admin/shell/AdminIcon";
import BusinessStatusBadge from "@/components/shared/BusinessStatusBadge";
import type { BusinessSubmissionStatus } from "@/types/admin";

/**
 * Banner kepemilikan yang tampil di semua view:
 * "✓ Hanya usaha milik Anda · Warung Rasa Desa · APPROVED".
 */
export default function OwnershipBanner({
  businessName,
  status,
}: {
  businessName: string;
  status: BusinessSubmissionStatus;
}) {
  return (
    <aside
      aria-label="Kepemilikan usaha"
      className="flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-xl border border-slate-200 bg-surface px-4 py-3 text-sm"
    >
      <AdminIcon name="check" className="h-4 w-4 shrink-0 text-success" strokeWidth={2.4} />
      <span className="font-medium text-ink">Hanya usaha milik Anda</span>
      <span aria-hidden="true" className="text-muted">
        ·
      </span>
      <span className="font-semibold text-ink">{businessName}</span>
      <span aria-hidden="true" className="text-muted">
        ·
      </span>
      <BusinessStatusBadge status={status} />
    </aside>
  );
}
