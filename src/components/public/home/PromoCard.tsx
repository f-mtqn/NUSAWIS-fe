import Image from "next/image";
import Link from "next/link";
import PublicIcon from "@/components/public/PublicIcon";
import type { HeroPromo } from "@/types/public";
import { cn } from "@/utils/cn";

/**
 * Kartu sorotan. Desktop: melayang di pojok kanan atas hero (diatur HeroBanner).
 * Tablet: horizontal (gambar kiri, teks kanan). Mobile: kartu penuh di bawah hero.
 */
export default function PromoCard({ promo, className }: { promo: HeroPromo; className?: string }) {
  return (
    <article
      className={cn(
        "group relative flex overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-2.5 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur",
        "flex-row items-stretch gap-3 lg:flex-col lg:gap-0",
        className
      )}
    >
      <div className="relative aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-xl sm:w-44 lg:aspect-[16/9] lg:w-full">
        <Image
          src={promo.imageUrl}
          alt={promo.imageAlt}
          fill
          sizes="(min-width: 1024px) 260px, 176px"
          className="object-cover object-[50%_35%] transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 py-1 pr-1 lg:px-1.5 lg:pb-1.5 lg:pt-3">
        <div>
          <h2 className="text-[15px] font-semibold leading-snug text-ink">{promo.title}</h2>
          <p className="mt-1 line-clamp-2 text-sm leading-snug text-muted">{promo.description}</p>
        </div>
        {/* Seluruh kartu dapat diklik lewat ::after; tombol tetap terlihat sebagai CTA */}
        <Link
          href={promo.href}
          className={cn(
            "inline-flex h-11 items-center justify-between gap-2 rounded-full bg-primary pl-4 pr-3 text-sm font-semibold text-white sm:min-w-44 sm:self-start lg:h-9 lg:self-stretch",
            "shadow-sm transition-colors hover:bg-primary-hover active:bg-primary-strong",
            "after:absolute after:inset-0 after:content-['']"
          )}
        >
          {promo.ctaLabel}
          <PublicIcon
            name="arrowRight"
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.2}
          />
        </Link>
      </div>
    </article>
  );
}
