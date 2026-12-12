import Link from "next/link";
import { exploreHref } from "@/lib/public-routes";
import type { PublicCategory, PublicCategoryId } from "@/types/public";
import { cn } from "@/utils/cn";
import CategoryIcon from "@/components/public/destination/CategoryIcon";

/**
 * Strip kategori bergaya filter bar. Mobile: geser horizontal (scroll-snap) di
 * dalam strip sendiri sehingga halaman tidak ikut melebar. md+: dibagi rata.
 */
export default function CategoryStrip({
  categories,
  activeId,
  className,
}: {
  categories: PublicCategory[];
  activeId?: PublicCategoryId;
  className?: string;
}) {
  if (categories.length === 0) return null;

  return (
    <nav aria-label="Kategori" className={cn("relative", className)}>
      <ul
        className={cn(
          "-mx-4 flex snap-x snap-mandatory gap-1 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:px-0",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "md:grid md:snap-none md:overflow-visible",
          // Kolom sebanyak kategori (maks. 6 per baris)
          "md:grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))]"
        )}
      >
        {categories.map((category) => {
          const active = category.id === activeId;
          return (
            <li key={category.id} className="shrink-0 snap-start">
              <Link
                href={exploreHref({ kategori: category.id })}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex min-h-[5.5rem] w-[6.5rem] flex-col items-center justify-center gap-2 rounded-xl px-2 py-3 text-center md:w-full",
                  "text-slate-600 transition-colors hover:bg-white/70 hover:text-ink",
                  active && "text-ink"
                )}
              >
                <CategoryIcon
                  id={category.id}
                  className="h-7 w-7 transition-transform duration-200 group-hover:-translate-y-0.5"
                />
                <span className="text-[13px] font-medium leading-tight sm:text-sm">{category.name}</span>
                {/* Garis indikator: tampil saat aktif, hover, atau fokus keyboard */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-5 bottom-0 h-0.5 origin-center rounded-full bg-primary transition-transform duration-200",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>
      {/* Isyarat ada konten lanjutan di kanan (mobile saja) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -right-4 w-10 bg-gradient-to-l from-surface to-transparent sm:-right-6 md:hidden"
      />
    </nav>
  );
}
