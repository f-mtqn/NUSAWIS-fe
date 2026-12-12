import type { PublicDestinationDetail } from "@/types/public";
import CharacteristicsCard from "./CharacteristicsCard";
import FacilitiesCard from "./FacilitiesCard";
import VisitInfoCard from "./VisitInfoCard";

/** Kolom kiri: tentang destinasi, informasi kunjungan, fasilitas, karakteristik. */
export default function DestinationInfoSection({ destination }: { destination: PublicDestinationDetail }) {
  return (
    <div className="space-y-7">
      <section aria-labelledby="tentang-destinasi">
        <h2 id="tentang-destinasi" className="text-xl font-semibold tracking-tight text-ink">
          Tentang {destination.name}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink/85">{destination.description}</p>
      </section>

      <VisitInfoCard visit={destination.visit} />
      <FacilitiesCard facilities={destination.facilities} />
      <CharacteristicsCard characteristics={destination.characteristics} />
    </div>
  );
}
