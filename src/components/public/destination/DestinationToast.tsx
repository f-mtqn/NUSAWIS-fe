"use client";

import { useEffect, useRef } from "react";
import PublicIcon from "@/components/public/PublicIcon";

/** Notifikasi ringkas yang muncul setelah rating/favorit berubah. */
export default function DestinationToast({
  message,
  onDismiss,
}: {
  message: string | null;
  onDismiss: () => void;
}) {
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => dismissRef.current(), 4500);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:bottom-6 sm:right-6 sm:justify-end"
    >
      <div className="flex w-full max-w-sm items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_18px_48px_-16px_rgba(15,23,42,0.35)]">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-strong">
          <PublicIcon name="check" className="h-4 w-4" strokeWidth={2.4} />
        </span>
        <p className="min-w-0 flex-1 text-sm font-medium text-ink">{message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-slate-100 hover:text-ink"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
