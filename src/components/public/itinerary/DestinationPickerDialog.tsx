"use client";

import { useDeferredValue, useId, useState } from "react";
import CrowdBadge from "@/components/public/CrowdBadge";
import DestinationImage from "@/components/public/destination/DestinationImage";
import PublicIcon from "@/components/public/PublicIcon";
import { EmptyState } from "@/components/ui/States";
import { formatOpeningHours } from "@/lib/public-itinerary";
import { normalizeText } from "@/lib/public-explore";
import { formatRupiah } from "@/lib/public-routes";
import type { ItineraryDay, ItineraryDestinationOption } from "@/types/public";
import ItineraryDialogShell from "./ItineraryDialogShell";

/** Picker destinasi untuk satu hari; pencarian nama/kategori/kecamatan. */
export default function DestinationPickerDialog({
  day,
  dayNumber,
  options,
  onClose,
  onSelect,
}: {
  day: ItineraryDay;
  dayNumber: number;
  options: ItineraryDestinationOption[];
  onClose: () => void;
  onSelect: (option: ItineraryDestinationOption) => void;
}) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const needle = normalizeText(deferredQuery);
  const filtered = needle
    ? options.filter((option) =>
        normalizeText(`${option.name} ${option.category.name} ${option.district.name}`).includes(needle)
      )
    : options;
  const addedSlugs = new Set(day.stops.map((stop) => stop.destinationSlug));

  return (
    <ItineraryDialogShell
      onClose={onClose}
      size="lg"
      title={`Tambah destinasi ke Hari ${dayNumber}`}
      description="Jam buka dan estimasi biaya terisi otomatis; Anda dapat mengubahnya setelah ditambahkan."
    >
      <div>
        <div className="flex min-h-12 items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 transition-shadow focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/15">
          <PublicIcon name="search" className="h-5 w-5 shrink-0 text-muted" />
          <label htmlFor={searchId} className="sr-only">
            Cari destinasi
          </label>
          <input
            id={searchId}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama, kategori, atau kecamatan..."
            autoComplete="off"
            className="h-11 min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian destinasi"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-slate-100 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          )}
        </div>

        <p className="mt-3 text-xs text-muted" aria-live="polite">
          {filtered.length} destinasi ditemukan
        </p>

        {filtered.length > 0 ? (
          <ul className="mt-2 space-y-2">
            {filtered.map((option) => {
              const alreadyAdded = addedSlugs.has(option.slug);
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(option)}
                    aria-label={`Tambahkan ${option.name}`}
                    className="group flex w-full items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-3 text-left transition-colors hover:border-primary hover:bg-primary-soft/40 focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
                  >
                    <DestinationImage
                      src={option.imageUrl}
                      alt={option.imageAlt}
                      categoryId={option.category.id}
                      sizes="80px"
                      className="h-16 w-20 shrink-0 rounded-lg"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{option.name}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {option.category.name} · Kec. {option.district.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        Jam buka {formatOpeningHours(option.openingHours)}
                      </p>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-ink">
                          {formatRupiah(option.estimatedCostPerPerson)}
                          <span className="font-normal text-muted"> {option.priceUnit}</span>
                        </span>
                        <CrowdBadge level={option.crowdLevel} className="px-2 py-0.5 text-[11px]" />
                        {alreadyAdded && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-muted">
                            Sudah ada di hari ini
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-strong transition-colors group-hover:bg-primary group-hover:text-white">
                      <PublicIcon name="plus" className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            className="mt-3 rounded-xl py-10"
            icon={<PublicIcon name="search" className="h-8 w-8" />}
            title="Destinasi tidak ditemukan"
            description="Coba kata kunci lain atau kosongkan pencarian."
          />
        )}
      </div>
    </ItineraryDialogShell>
  );
}
