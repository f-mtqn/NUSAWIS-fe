"use client";

import { useState } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { Dialog } from "@/components/ui/Dialog";
import type { DestinationPhoto } from "@/types/public";
import { cn } from "@/utils/cn";
import DestinationImage from "./DestinationImage";

/**
 * Galeri foto bergaya listing: hero besar di kiri dan grid 2×2 di kanan pada
 * desktop; hero + tiga thumbnail pada tablet/mobile. Semua foto dapat dibuka
 * di lightbox.
 */
export default function DestinationGallery({
  photos,
  name,
  categoryId,
}: {
  photos: DestinationPhoto[];
  name: string;
  categoryId: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const hero = photos[0];
  const thumbnails = photos.slice(1, 4);
  const current = active === null ? null : photos[active];

  function show(index: number) {
    if (photos.length === 0) return;
    setActive((index + photos.length) % photos.length);
  }

  return (
    <>
      <div className="grid gap-2 lg:h-[27rem] lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:h-[30rem]">
        <button
          type="button"
          onClick={() => show(0)}
          aria-label={`Buka foto utama ${name}`}
          className="group relative block overflow-hidden rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 lg:h-full"
        >
          <DestinationImage
            src={hero?.url}
            alt={hero?.alt ?? `Foto utama ${name}`}
            categoryId={categoryId}
            priority
            sizes="(min-width: 1024px) 760px, 100vw"
            className="aspect-[16/10] w-full sm:aspect-[16/9] lg:aspect-auto lg:h-full"
            imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            <PublicIcon name="image" className="h-3.5 w-3.5" />
            Gambar utama
          </span>
        </button>

        <div className="grid grid-cols-3 gap-2 lg:grid-cols-2 lg:grid-rows-2">
          {thumbnails.map((photo, index) => (
            <button
              key={`${photo.url}-${index}`}
              type="button"
              onClick={() => show(index + 1)}
              aria-label={`Buka foto galeri ${index + 1}: ${photo.alt}`}
              className={cn(
                "group relative block overflow-hidden rounded-xl focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2",
                "lg:h-full"
              )}
            >
              <DestinationImage
                src={photo.url}
                alt={photo.alt}
                categoryId={categoryId}
                sizes="(min-width: 1024px) 240px, 33vw"
                className="aspect-square w-full lg:aspect-auto lg:h-full"
                imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-950/5 transition group-hover:ring-slate-950/15" />
            </button>
          ))}

          <button
            type="button"
            onClick={() => show(0)}
            className="hidden flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary-strong focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 lg:flex"
          >
            <PublicIcon name="image" className="h-5 w-5" />
            Lihat semua foto
          </button>
        </div>
      </div>

      <Dialog
        open={active !== null}
        onClose={() => setActive(null)}
        labelledBy="gallery-dialog-title"
        className="sm:max-w-4xl backdrop:bg-slate-950/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex max-h-[92dvh] flex-col">
          <header className="flex items-center justify-between gap-4 border-b border-slate-200/80 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <h2 id="gallery-dialog-title" className="truncate text-base font-semibold text-ink">
                Galeri {name}
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {current && active !== null ? `${active + 1} / ${photos.length}` : ""}
                {current ? ` · ${current.alt}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Tutup galeri"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-ink transition-colors hover:bg-slate-100"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>

          <div className="relative flex h-[46vh] shrink-0 items-center justify-center bg-slate-900 sm:h-[56vh]">
            <DestinationImage
              src={current?.url}
              alt={current?.alt ?? name}
              categoryId={categoryId}
              sizes="(min-width: 1024px) 896px, 100vw"
              className="h-full w-full"
            />

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => show((active ?? 0) - 1)}
                  aria-label="Foto sebelumnya"
                  className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg transition-colors hover:bg-white sm:left-3"
                >
                  <PublicIcon name="arrowRight" className="h-5 w-5 rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => show((active ?? 0) + 1)}
                  aria-label="Foto berikutnya"
                  className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg transition-colors hover:bg-white sm:right-3"
                >
                  <PublicIcon name="arrowRight" className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto border-t border-slate-200/80 p-3">
              {photos.map((photo, index) => (
                <button
                  key={`${photo.url}-thumb-${index}`}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Tampilkan foto ${index + 1}: ${photo.alt}`}
                  aria-current={index === active ? "true" : undefined}
                  className={cn(
                    "relative block h-14 w-20 shrink-0 overflow-hidden rounded-lg focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2",
                    index === active ? "ring-2 ring-primary ring-offset-2" : "opacity-75 hover:opacity-100"
                  )}
                >
                  <DestinationImage
                    src={photo.url}
                    alt=""
                    categoryId={categoryId}
                    sizes="80px"
                    className="h-full w-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </Dialog>
    </>
  );
}
