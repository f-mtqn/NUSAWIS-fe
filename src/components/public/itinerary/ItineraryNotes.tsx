"use client";

import { useEffect, useState } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { takeItineraryNotes } from "@/lib/itinerary-notice";

/** Catatan penyusunan otomatis (mis. budget kurang), tampil sekali setelah itinerary dibuat. */
export default function ItineraryNotes({ itineraryId }: { itineraryId: string }) {
  const [notes, setNotes] = useState<string[]>([]);

  useEffect(() => {
    const stored = takeItineraryNotes(itineraryId);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sekali saat dibuka, dari sessionStorage
    if (stored.length > 0) setNotes(stored);
  }, [itineraryId]);

  if (notes.length === 0) return null;
  return (
    <div role="status" className="mt-5 flex items-start gap-2 rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning">
      <PublicIcon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 space-y-1">
        {notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
    </div>
  );
}
