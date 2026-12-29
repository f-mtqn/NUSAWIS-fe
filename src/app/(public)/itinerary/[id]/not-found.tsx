import Link from "next/link";
import Container from "@/components/layouts/Container";
import PublicIcon from "@/components/public/PublicIcon";
import { outlinePillClasses } from "@/components/public/styles";
import { buttonClasses } from "@/components/ui/Button";

/** 404 itinerary: tidak ada di backend atau milik akun lain. */
export default function ItineraryNotFound() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-lg text-center">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <PublicIcon name="calendar" className="h-8 w-8" />
        </span>

        <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-primary">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Itinerary tidak ditemukan
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Itinerary yang Anda buka tidak tersedia atau sudah dihapus. Kembali ke daftar untuk
          memilih perjalanan lain.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/itinerary" className={buttonClasses({ className: "rounded-full" })}>
            Daftar itinerary
            <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
          </Link>
          <Link href="/" className={outlinePillClasses()}>
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </Container>
  );
}
