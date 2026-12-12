import Link from "next/link";
import Container from "@/components/layouts/Container";
import PublicIcon from "@/components/public/PublicIcon";
import { outlinePillClasses } from "@/components/public/styles";
import { buttonClasses } from "@/components/ui/Button";
import { PUBLIC_ROUTES } from "@/lib/public-routes";

/** 404 khusus destinasi: slug tidak ada di dataset publik. */
export default function DestinationNotFound() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-lg text-center">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <PublicIcon name="mapPin" className="h-8 w-8" />
        </span>

        <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-primary">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Destinasi tidak ditemukan
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Alamat yang Anda buka tidak cocok dengan destinasi mana pun. Periksa kembali tautannya atau
          mulai pencarian baru.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={PUBLIC_ROUTES.explore} className={buttonClasses({ className: "rounded-full" })}>
            Cari destinasi lain
            <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
          </Link>
          <Link href={PUBLIC_ROUTES.home} className={outlinePillClasses()}>
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </Container>
  );
}
