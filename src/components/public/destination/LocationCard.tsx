import PublicIcon from "@/components/public/PublicIcon";
import { buttonClasses } from "@/components/ui/Button";
import { directionsUrl } from "@/lib/public-destination";
import type { DestinationLocation } from "@/types/public";
import LocationMapPreview from "./LocationMapPreview";

/** Kartu lokasi: pratinjau peta, alamat lengkap, dan petunjuk arah. */
export default function LocationCard({
  name,
  location,
}: {
  name: string;
  location: DestinationLocation;
}) {
  return (
    <section
      aria-labelledby="lokasi-destinasi"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <h2 id="lokasi-destinasi" className="text-lg font-semibold tracking-tight text-ink">
        Lokasi
      </h2>

      <div className="mt-3">
        <LocationMapPreview label={name} />
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted">{location.address}</p>

      <a
        href={directionsUrl(location)}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses({ className: "mt-4 w-full rounded-xl" })}
      >
        Buka petunjuk arah
        <PublicIcon name="arrowRight" className="h-4 w-4 -rotate-45" strokeWidth={2} />
      </a>
    </section>
  );
}
