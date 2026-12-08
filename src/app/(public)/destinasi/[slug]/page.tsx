import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import CrowdBadge from "@/components/public/CrowdBadge";
import PublicIcon, { StarIcon } from "@/components/public/PublicIcon";
import DestinationImage from "@/components/public/home/DestinationImage";
import { outlinePillClasses } from "@/components/public/home/shared";
import { Skeleton } from "@/components/ui/States";
import { PUBLIC_ROUTES, formatPriceRange, formatRating } from "@/lib/public-routes";
import { getPublicDestinationBySlug, getPublicDestinationSlugs } from "@/services/public";

/** Destinasi yang sudah diketahui diprerender; slug lain dirender saat diminta. */
export async function generateStaticParams() {
  return (await getPublicDestinationSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/destinasi/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getPublicDestinationBySlug(slug);
  return { title: `${destination?.name ?? "Destinasi"} | Nusawis` };
}

/**
 * Placeholder halaman detail destinasi publik: menampilkan ringkasan dari data
 * yang sama dengan kartu Beranda. Halaman detail lengkap menyusul.
 */
export default function DestinationPage({ params }: PageProps<"/destinasi/[slug]">) {
  return (
    <Container className="py-8 sm:py-12">
      <Suspense fallback={<DestinationSkeleton />}>
        <DestinationContent params={params} />
      </Suspense>
    </Container>
  );
}

async function DestinationContent({ params }: { params: PageProps<"/destinasi/[slug]">["params"] }) {
  const { slug } = await params;
  const destination = await getPublicDestinationBySlug(slug);
  if (!destination) notFound();

  const { name, category, district, rating, reviewCount, price, crowdLevel } = destination;

  return (
    <article className="mx-auto max-w-4xl">
      <Link
        href={PUBLIC_ROUTES.home}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-medium text-muted hover:text-primary md:min-h-9"
      >
        <PublicIcon name="arrowRight" className="h-4 w-4 rotate-180" strokeWidth={2} />
        Kembali ke Beranda
      </Link>

      <DestinationImage
        src={destination.imageUrl}
        alt={destination.imageAlt}
        categoryId={category.id}
        sizes="(min-width: 1024px) 896px, 100vw"
        className="mt-4 aspect-[16/9] rounded-3xl"
      />

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{name}</h1>
          <p className="mt-2 text-muted">
            {category.name} · Kec. {district.name}
          </p>
          <p className="mt-2 flex items-center gap-1 text-ink">
            <StarIcon className="h-4 w-4 text-amber-500" />
            <span className="sr-only">Rating</span>
            <span className="font-medium">{formatRating(rating)}</span>
            <span className="text-muted">({reviewCount} ulasan)</span>
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <CrowdBadge level={crowdLevel} className="px-3 py-1" />
          <p className="text-lg font-semibold text-ink">
            <span className="sr-only">Kisaran harga </span>
            {formatPriceRange(price)}
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-surface p-6 text-sm text-muted">
        Informasi lengkap (deskripsi, jam buka, fasilitas, lokasi, dan ulasan) sedang disiapkan.
      </div>

      <div className="mt-8">
        <Link href={PUBLIC_ROUTES.explore} className={outlinePillClasses()}>
          Jelajahi tujuan lain
          <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
        </Link>
      </div>
    </article>
  );
}

function DestinationSkeleton() {
  return (
    <div className="mx-auto max-w-4xl" aria-busy="true">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-4 aspect-[16/9] rounded-3xl" />
      <Skeleton className="mt-6 h-9 w-72" />
      <Skeleton className="mt-3 h-4 w-48" />
    </div>
  );
}
