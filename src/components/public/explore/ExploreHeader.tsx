import Link from "next/link";
import PublicIcon from "@/components/public/PublicIcon";
import { PUBLIC_ROUTES } from "@/lib/public-routes";

/** Judul halaman Jelajahi dengan tombol kembali ke Beranda. */
export default function ExploreHeader({
  title = "Jelajahi Kabupaten ABC",
  subtitle = "Temukan destinasi dan layanan untuk perjalanan Anda.",
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-2 sm:gap-3">
      <Link
        href={PUBLIC_ROUTES.home}
        aria-label="Kembali ke Beranda"
        className="-ml-2.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-slate-100 hover:text-primary"
      >
        <PublicIcon name="arrowRight" className="h-6 w-6 rotate-180" strokeWidth={2} />
      </Link>
      <div className="min-w-0 pt-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">{title}</h1>
        <p className="mt-1.5 text-[15px] text-muted sm:text-base">{subtitle}</p>
      </div>
    </div>
  );
}
