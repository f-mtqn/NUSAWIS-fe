import Link from "next/link";
import CrowdBadge from "@/components/public/CrowdBadge";
import PublicIcon, { StarIcon } from "@/components/public/PublicIcon";
import DestinationImage from "@/components/public/destination/DestinationImage";
import Spinner from "@/components/ui/Spinner";
import { destinationHref, formatPriceRange, formatRating } from "@/lib/public-routes";
import type { PersonalRecommendation } from "@/types/public";
import { cn } from "@/utils/cn";

export default function RecommendationRankCard({
  recommendation,
  favorite,
  saving,
  wide = false,
  onToggleFavorite,
  onExplain,
}: {
  recommendation: PersonalRecommendation;
  favorite: boolean;
  saving: boolean;
  wide?: boolean;
  onToggleFavorite: () => void;
  onExplain: () => void;
}) {
  const { destination, rank, qualityScore } = recommendation;

  return (
    <article
      className="group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-14px_rgba(15,23,42,0.28)]"
    >
      <div className="relative overflow-hidden rounded-xl">
        <DestinationImage
          src={destination.imageUrl}
          alt={destination.imageAlt}
          categoryId={destination.category.id}
          sizes={
            wide
              ? "(min-width: 1280px) 1200px, 100vw"
              : "(min-width: 1280px) 380px, (min-width: 640px) 50vw, 100vw"
          }
          className={cn("aspect-[16/10] w-full", wide && "sm:aspect-[21/9]")}
          imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-primary shadow-sm backdrop-blur-sm">
          Peringkat {rank}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3.5">
        <h3 className="text-[17px] font-semibold leading-snug text-ink">
          <Link
            href={destinationHref(destination.slug)}
            className="rounded transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            {destination.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-muted">
          {destination.category.name} · Kec. {destination.district.name}
        </p>
        <p className="mt-1.5 flex items-center gap-1 text-sm text-ink">
          <StarIcon className="h-3.5 w-3.5 text-amber-500" />
          {destination.reviewCount > 0 ? (
            <>
              <span className="sr-only">Rating</span>
              <span className="font-medium">{formatRating(destination.rating)}</span>
              <span className="text-muted">({destination.reviewCount} ulasan)</span>
            </>
          ) : (
            <span className="text-muted">Belum ada ulasan</span>
          )}
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[15px] font-semibold text-ink">
            <span className="sr-only">Kisaran harga </span>
            {formatPriceRange(destination.price)}
          </p>
          <CrowdBadge level={destination.crowdLevel} />
        </div>

        <div className="mt-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-ink">
            <PublicIcon name="sparkle" className="h-3.5 w-3.5 text-primary" />
            Skor kualitas {qualityScore}/100
          </span>
        </div>

        <button
          type="button"
          onClick={onExplain}
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 self-start rounded-lg text-sm font-medium text-primary transition-colors hover:text-primary-strong lg:min-h-9"
        >
          <PublicIcon name="info" className="h-4 w-4" />
          Mengapa direkomendasikan
        </button>

        <div className="mt-auto flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3">
          <Link
            href={destinationHref(destination.slug)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft hover:text-primary-strong lg:min-h-9"
          >
            Lihat detail
            <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
          </Link>
          <button
            type="button"
            aria-pressed={favorite}
            onClick={onToggleFavorite}
            disabled={saving}
            aria-busy={saving || undefined}
            className={cn(
              "ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors disabled:opacity-60 lg:min-h-9",
              favorite
                ? "bg-primary-soft text-primary-strong"
                : "text-muted hover:bg-slate-100 hover:text-ink"
            )}
          >
            {saving ? (
              <Spinner />
            ) : (
              <PublicIcon
                name="heart"
                className="h-4 w-4"
                fill={favorite ? "currentColor" : "none"}
                strokeWidth={1.9}
              />
            )}
            Favorit
          </button>
        </div>
      </div>
    </article>
  );
}
