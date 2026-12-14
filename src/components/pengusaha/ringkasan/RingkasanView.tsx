import AdminIcon from "@/components/admin/shell/AdminIcon";
import MetricTile from "@/components/ui/MetricTile";
import type { BusinessContext, BusinessDashboardSummary } from "@/types/pengusaha";
import { formatNumber } from "@/utils/format";
import ActiveBusinessCard from "./ActiveBusinessCard";
import ManagementCard from "./ManagementCard";

/** Ringkasan Dashboard Usaha: usaha aktif, 3 metrik, dan pintasan pengelolaan. */
export default function RingkasanView({
  context,
  summary,
}: {
  context: BusinessContext;
  summary: BusinessDashboardSummary;
}) {
  const { business, profile } = context;
  const { metrics } = summary;

  return (
    <div className="space-y-5 sm:space-y-6">
      <ActiveBusinessCard business={business} />

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <li>
          <MetricTile
            label="Produk/Jasa"
            value={formatNumber(metrics.products)}
            caption="Produk yang ditampilkan"
            icon="table"
          />
        </li>
        <li>
          <MetricTile
            label="Galeri Foto"
            value={formatNumber(metrics.photos)}
            caption="Foto tersimpan"
            icon="image"
          />
        </li>
        <li>
          <MetricTile
            label="Status usaha"
            value={metrics.statusLabel}
            caption={metrics.statusCaption}
            icon="check"
          />
        </li>
      </ul>

      <ManagementCard updatedAt={summary.updatedAt} />

      <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
        <AdminIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <span>
          Akun Anda tetap Wisatawan. Ruang ini tersedia karena Anda memiliki{" "}
          {formatNumber(profile.approvedBusinessCount)} usaha yang disetujui.
        </span>
      </p>
    </div>
  );
}
