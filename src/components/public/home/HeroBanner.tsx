import Image from "next/image";
import PublicIcon from "@/components/public/PublicIcon";
import type { HeroContent, HeroPromo } from "@/types/public";
import PromoCard from "./PromoCard";

/**
 * Hero dengan foto lanskap + scrim gradien agar teks putih selalu terbaca.
 * Kartu promo melayang di kanan atas pada desktop; di bawah hero pada tablet/mobile.
 */
export default function HeroBanner({ hero, promo }: { hero: HeroContent; promo: HeroPromo }) {
  return (
    <div className="relative flex flex-col gap-4 lg:block">
      <section
        aria-labelledby="hero-title"
        className="relative isolate flex min-h-[26rem] items-end overflow-hidden rounded-3xl bg-slate-800 sm:min-h-[30rem] lg:min-h-[37.5rem] lg:items-center"
      >
        <Image
          src={hero.imageUrl}
          alt={hero.imageAlt}
          fill
          priority
          sizes="(min-width: 1440px) 1360px, 100vw"
          className="-z-20 object-cover object-[45%_40%]"
        />
        {/* Scrim: gelap di kiri-bawah (area teks), tetap memperlihatkan foto di kanan */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-slate-950/5 lg:bg-gradient-to-r lg:from-slate-950/75 lg:via-slate-950/35 lg:to-transparent"
        />

        <div className="w-full max-w-2xl p-6 sm:p-10 lg:max-w-4xl lg:p-14">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm sm:text-sm">
            <PublicIcon name="sparkle" className="h-3.5 w-3.5" strokeWidth={2} />
            {hero.badge}
          </p>
          <h1
            id="hero-title"
            className="mt-4 text-[2rem] font-bold leading-[1.1] tracking-tight text-white text-balance sm:text-5xl lg:mt-5 xl:text-6xl"
          >
            {hero.titleLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/90 sm:text-lg">{hero.subtitle}</p>
        </div>
      </section>

      <PromoCard promo={promo} className="lg:absolute lg:right-6 lg:top-6 lg:w-64 xl:w-72" />
    </div>
  );
}
