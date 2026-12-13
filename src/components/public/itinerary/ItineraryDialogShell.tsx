"use client";

import { useId, type ReactNode } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { cn } from "@/utils/cn";

/**
 * Kerangka dialog itinerary: header dengan tombol tutup 44px, isi yang dapat
 * digulir, dan footer aksi. Backdrop selalu transparan + blur.
 */
export default function ItineraryDialogShell({
  onClose,
  title,
  description,
  pending = false,
  size = "md",
  footer,
  children,
}: {
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** Menonaktifkan backdrop/Esc/tutup saat aksi berjalan. */
  pending?: boolean;
  size?: "md" | "lg";
  footer?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Dialog
      open
      onClose={onClose}
      labelledBy={titleId}
      describedBy={description ? descriptionId : undefined}
      dismissible={!pending}
      className={cn(
        "backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm",
        size === "lg" ? "sm:max-w-2xl" : "sm:max-w-lg"
      )}
    >
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-xl font-semibold tracking-tight text-ink">
              {title}
            </h2>
            {description && (
              <div id={descriptionId} className="mt-1 text-sm leading-relaxed text-muted">
                {description}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label="Tutup dialog"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-ink transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>

        {footer && (
          <footer className="flex flex-col-reverse gap-2 border-t border-slate-200/80 px-5 py-3 sm:flex-row sm:items-center sm:justify-end">
            {footer}
          </footer>
        )}
      </div>
    </Dialog>
  );
}
