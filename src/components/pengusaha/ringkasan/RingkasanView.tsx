import AdminIcon from "@/components/admin/shell/AdminIcon";
import { BUSINESS_STATUS_META } from "@/components/admin/status";
import MetricTile from "@/components/ui/MetricTile";
import { MAX_GALLERY_PHOTOS } from "@/lib/pengusaha";
import type { BusinessContext } from "@/types/pengusaha";
import { formatNumber } from "@/utils/format";
import ActiveBusinessCard from "./ActiveBusinessCard";
import ManagementCard from "./ManagementCard";

/** Ringkasan Dashboard Usaha: usaha aktif, 3 metrik, dan pintasan pengelolaan. */
export default function RingkasanView({
  context: { business, counts },
  coverUrl,
}: {
  context: BusinessContext;
  /** Foto pertama di galeri */
  coverUrl?: string;
}) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <ActiveBusinessCard business={business} coverUrl={coverUrl} />

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <li>
          <MetricTile
            label="Produk/Jasa"
            value={formatNumber(counts.products)}
            caption="Produk dan jasa tersimpan"
            icon="table"
          />
        </li>
        <li>
          <MetricTile
            label="Galeri Foto"
            value={formatNumber(counts.photos)}
            caption={`Dari maksimal ${MAX_GALLERY_PHOTOS} foto`}
            icon="image"
          />
        </li>
        <li>
          <MetricTile
            label="Status usaha"
            value={BUSINESS_STATUS_META[business.status].label}
            caption="Dashboard Usaha terbuka"
            icon="check"
          />
        </li>
      </ul>

      <ManagementCard />

      <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
        <AdminIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <span>
          Akun Anda tetap Wisatawan. Ruang ini tersedia karena usaha Anda sudah disetujui.
        </span>
      </p>
    </div>
  );
}
