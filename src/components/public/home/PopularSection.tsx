import Link from "next/link";
import PublicIcon from "@/components/public/PublicIcon";
import { EmptyState } from "@/components/ui/States";
import { PUBLIC_ROUTES } from "@/lib/public-routes";
import type { DestinationCardItem } from "@/types/public";
import DestinationCard from "@/components/public/destination/DestinationCard";
import SectionHeader from "./SectionHeader";
import { outlinePillClasses } from "@/components/public/styles";

/** Rekomendasi Populer: grid 1 / 2 / 3 kolom (mobile / tablet / desktop). */
export default function PopularSection({ destinations }: { destinations: DestinationCardItem[] }) {
  return (
    <section aria-labelledby="popular-title">
      <SectionHeader
        id="popular-title"
        title="Rekomendasi Populer"
        description="Pilihan umum dari informasi terbit; bukan rekomendasi personal."
      />

      {destinations.length > 0 ? (
        <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {destinations.map((destination) => (
            <li key={destination.id}>
              <DestinationCard destination={destination} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          className="mt-8 rounded-2xl py-12"
          icon={<PublicIcon name="mapPin" className="h-8 w-8" />}
          title="Belum ada rekomendasi"
          description="Destinasi populer akan tampil di sini setelah informasinya diterbitkan."
        />
      )}

      <div className="mt-8">
        <Link href={PUBLIC_ROUTES.recommendations} className={outlinePillClasses()}>
          Lihat semua rekomendasi
          <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
        </Link>
      </div>
    </section>
  );
}
