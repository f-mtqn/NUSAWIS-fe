"use client";

import { useId } from "react";
import PublicIcon from "@/components/public/PublicIcon";

/** Pencarian judul itinerary dengan tombol bersihkan. */
export default function ItinerarySearch({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
}) {
  const inputId = useId();

  return (
    <div>
      <label htmlFor={inputId} className="text-sm font-medium text-ink">
        Cari itinerary
      </label>
      <div className="mt-2 flex min-h-12 items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/15">
        <PublicIcon name="search" className="h-5 w-5 shrink-0 text-muted" />
        <input
          id={inputId}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              event.preventDefault();
              onQueryChange("");
            }
          }}
          placeholder="Cari judul perjalanan..."
          autoComplete="off"
          className="h-11 min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-slate-400 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Hapus pencarian"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-slate-100 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
