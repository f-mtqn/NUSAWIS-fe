import type { PublicDestinationDetail } from "@/types/public";
import CrowdCard from "./CrowdCard";
import LocationCard from "./LocationCard";

/** Kolom kanan yang menempel saat scroll di desktop. */
export default function DestinationSidebar({
  destination,
  generatedAt,
}: {
  destination: PublicDestinationDetail;
  generatedAt: string;
}) {
  return (
    <aside
      aria-label="Informasi destinasi"
      className="space-y-5 sm:grid sm:grid-cols-2 sm:items-start sm:gap-5 sm:space-y-0 lg:sticky lg:top-24 lg:block lg:space-y-5"
    >
      <CrowdCard crowd={destination.crowd} generatedAt={generatedAt} />
      <LocationCard name={destination.name} location={destination.location} />
    </aside>
  );
}
