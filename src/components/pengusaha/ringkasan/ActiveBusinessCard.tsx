import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import BusinessStatusBadge from "@/components/shared/BusinessStatusBadge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import PhotoTile from "@/components/ui/PhotoTile";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { destinationHref } from "@/lib/public-routes";
import type { BusinessProfile } from "@/types/pengusaha";
import { formatDateLong } from "@/utils/format";

/** Kartu "Usaha aktif Anda" dengan foto, detail, dan aksi utama. */
export default function ActiveBusinessCard({ business }: { business: BusinessProfile }) {
  return (
    <Card as="article" aria-labelledby="usaha-aktif-judul" className="rounded-2xl p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="usaha-aktif-judul" className="text-lg font-semibold tracking-tight text-ink">
          Usaha aktif Anda
        </h2>
        <BusinessStatusBadge status={business.status} />
      </header>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] lg:items-start lg:gap-7">
        <PhotoTile
          src={business.photo?.url}
          alt={business.photo?.alt ?? `Foto ${business.name}`}
          fallbackLabel={`Foto ${business.name}`}
          sizes="(max-width: 1024px) 100vw, 380px"
          className="aspect-[4/3] w-full rounded-xl border border-slate-200"
          priority
        />

        <div className="min-w-0">
          <h3 className="text-2xl font-semibold tracking-tight text-ink">{business.name}</h3>
          <p className="mt-1 text-sm text-muted">
            {business.category.name} · Kecamatan {business.district}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink">{business.description}</p>

          <dl className="mt-4 space-y-1.5 text-sm">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-1">
              <dt className="shrink-0 text-muted">Alamat:</dt>
              <dd className="min-w-0 text-ink">{business.address}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-1">
              <dt className="shrink-0 text-muted">Kontak:</dt>
              <dd className="min-w-0 text-ink">{business.contact}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-1">
              <dt className="shrink-0 text-muted">Destinasi terkait:</dt>
              <dd className="min-w-0 text-ink">
                {business.destination ? (
                  <Link
                    href={destinationHref(business.destination.slug)}
                    className="font-medium text-primary underline-offset-2 hover:underline"
                  >
                    {business.destination.name}
                  </Link>
                ) : (
                  <span className="text-muted">Belum ditautkan</span>
                )}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-muted sm:text-sm">
            Disetujui {formatDateLong(business.approvedAt)} · Pemilik: {business.owner.name}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={PENGUSAHA_ROUTES.profile} className={buttonClasses()}>
              Edit profil
            </Link>
            <Link
              href={destinationHref(business.slug)}
              className={buttonClasses({ variant: "outline", className: "border-primary/40 text-primary" })}
            >
              <AdminIcon name="store" className="h-4 w-4" />
              Lihat halaman usaha
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
