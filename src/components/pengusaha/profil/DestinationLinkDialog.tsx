"use client";

import { useDeferredValue, useId, useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import PhotoTile from "@/components/ui/PhotoTile";
import { EmptyState } from "@/components/ui/States";
import { normalizeText } from "@/lib/public-explore";
import type { LinkableDestination } from "@/types/pengusaha";

/**
 * Modal pencarian destinasi terkait untuk Profil Usaha.
 * BELUM DIPASANG: di backend, tautan destinasi hanya ditetapkan peninjau saat menyetujui usaha.
 */
export default function DestinationLinkDialog({
  open,
  currentId,
  destinations,
  onSelect,
  onClose,
}: {
  open: boolean;
  currentId: string | null;
  destinations: LinkableDestination[];
  onSelect: (destination: LinkableDestination) => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const needle = normalizeText(deferredQuery);
  const filtered = needle
    ? destinations.filter((destination) =>
        normalizeText(`${destination.name} ${destination.category} ${destination.district}`).includes(needle)
      )
    : destinations;

  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} className="sm:max-w-xl">
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 id={titleId} className="text-lg font-semibold tracking-tight text-ink">
            Pilih destinasi terkait
          </h2>
          <p className="mt-1 text-sm text-muted">
            Tautkan usaha ke destinasi yang terdaftar di NUSAWIS. Tautan bersifat opsional.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemilih destinasi"
          className="-mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink"
        >
          <AdminIcon name="close" className="h-5 w-5" />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
        <div className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <AdminIcon name="search" className="h-4 w-4 shrink-0 text-muted" />
          <label htmlFor={searchId} className="sr-only">
            Cari destinasi
          </label>
          <input
            id={searchId}
            type="text"
            inputMode="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama, kategori, atau kecamatan..."
            autoComplete="off"
            className="h-11 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian destinasi"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-slate-100 hover:text-ink"
            >
              <AdminIcon name="close" className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="mt-2 text-xs text-muted" aria-live="polite">
          {filtered.length} destinasi ditemukan
        </p>

        {filtered.length > 0 ? (
          <ul className="mt-2 space-y-2">
            {filtered.map((destination) => {
              const current = destination.id === currentId;
              return (
                <li key={destination.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(destination);
                      onClose();
                    }}
                    aria-label={`Pilih ${destination.name}`}
                    className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition-colors hover:border-primary hover:bg-primary-soft/40 focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <PhotoTile
                      src={destination.imageUrl}
                      alt={destination.imageAlt}
                      fallbackLabel={destination.name}
                      sizes="64px"
                      className="h-14 w-16 shrink-0 rounded-lg"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{destination.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted">
                        {destination.category} · Kec. {destination.district}
                      </span>
                    </span>
                    {current ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary-strong">
                        <AdminIcon name="tick" className="h-3 w-3" />
                        Ditautkan
                      </span>
                    ) : (
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                        <AdminIcon name="plus" className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            className="mt-3 rounded-xl py-10"
            icon={<AdminIcon name="search" className="h-8 w-8" />}
            title="Destinasi tidak ditemukan"
            description="Coba kata kunci lain atau kosongkan pencarian."
          />
        )}
      </div>

      <footer className="flex shrink-0 items-center justify-end border-t border-slate-100 px-4 py-3 sm:px-6">
        <Button variant="outline" onClick={onClose}>
          Tutup
        </Button>
      </footer>
    </Dialog>
  );
}
