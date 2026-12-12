import Link from "next/link";
import CrowdBadge from "@/components/public/CrowdBadge";
import { StarIcon } from "@/components/public/PublicIcon";
import { destinationHref, formatPriceRange, formatRating } from "@/lib/public-routes";
import type { DestinationCardItem } from "@/types/public";
import DestinationImage from "./DestinationImage";

/** Kartu destinasi bergaya listing: seluruh kartu dapat diklik ke halaman detail. */
export default function DestinationCard({
  destination,
  sizes = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw",
}: {
  destination: DestinationCardItem;
  /** Petunjuk lebar gambar untuk next/image (sesuaikan dengan grid pemakai) */
  sizes?: string;
}) {
  const { name, slug, category, district, rating, reviewCount, price, crowdLevel } = destination;
  const ratingText = formatRating(rating);

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-14px_rgba(15,23,42,0.28)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary/50">
      <DestinationImage
        src={destination.imageUrl}
        alt={destination.imageAlt}
        categoryId={category.id}
        sizes={sizes}
        className="aspect-[16/10] rounded-xl"
        imageClassName="transition-transform duration-500 ease-out group-hover:scale-105"
      />

      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3.5">
        <h3 className="text-[17px] font-semibold leading-snug text-ink">
          {/* ::after membuat seluruh kartu menjadi area klik */}
          <Link
            href={destinationHref(slug)}
            className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus:outline-none"
          >
            {name}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-muted">
          {category.name} · Kec. {district.name}
        </p>
        <p className="mt-1.5 flex items-center gap-1 text-sm text-ink">
          <StarIcon className="h-3.5 w-3.5 text-amber-500" />
          <span className="sr-only">Rating</span>
          <span className="font-medium">{ratingText}</span>
          <span className="text-muted">({reviewCount} ulasan)</span>
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <p className="text-[15px] text-ink">
            <span className="sr-only">Kisaran harga </span>
            <span className="font-semibold">{formatPriceRange(price)}</span>
          </p>
          <CrowdBadge level={crowdLevel} />
        </div>
      </div>
    </article>
  );
}
