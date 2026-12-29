"use client";

import { useEffect } from "react";
import ItineraryDialogShell from "./ItineraryDialogShell";

const noop = () => {};

/**
 * Dialog proses yang menutup halaman selama itinerary dibuat / disimpan, dan tetap tampil
 * sampai halaman berikutnya terbuka supaya pengguna tahu prosesnya belum selesai.
 */
export default function ItineraryProgress({
  title,
  message,
  description,
}: {
  title: string;
  message: string;
  description: string;
}) {
  // Kembali lewat tombol Back browser: halaman lama bisa dipulihkan beserta dialog ini.
  useEffect(() => {
    const reloadIfRestored = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", reloadIfRestored);
    return () => window.removeEventListener("pageshow", reloadIfRestored);
  }, []);

  return (
    <ItineraryDialogShell onClose={noop} pending title={title}>
      <div role="status" className="flex flex-col items-center py-8 text-center">
        <span
          aria-hidden="true"
          className="h-12 w-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary"
        />
        <p className="mt-5 text-base font-semibold text-ink">{message}</p>
        <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      </div>
    </ItineraryDialogShell>
  );
}
