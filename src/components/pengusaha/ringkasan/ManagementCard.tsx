import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { formatDateTimeWib } from "@/utils/format";

/** Kartu "Lanjutkan pengelolaan" dengan tautan ke Produk & Galeri. */
export default function ManagementCard({ updatedAt }: { updatedAt: string }) {
  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Lanjutkan pengelolaan</h2>
      <p className="mt-1 text-sm text-muted">Pastikan pengunjung melihat informasi yang lengkap dan terbaru.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={PENGUSAHA_ROUTES.products} className={buttonClasses()}>
          Kelola Produk/Jasa
        </Link>
        <Link href={PENGUSAHA_ROUTES.gallery} className={buttonClasses({ variant: "outline" })}>
          Kelola Galeri Foto
        </Link>
      </div>

      {updatedAt && (
        <p className="mt-4 text-xs text-muted">Profil terakhir diperbarui {formatDateTimeWib(updatedAt)}.</p>
      )}
    </Card>
  );
}
