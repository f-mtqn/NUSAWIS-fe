import DestinationCard from "@/components/public/destination/DestinationCard";
import type { DestinationCardItem } from "@/types/public";

/** Grid hasil: 1 / 2 / 3 kolom (mobile / tablet / desktop). */
export default function ResultsGrid({ items }: { items: DestinationCardItem[] }) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
      {items.map((destination) => (
        <li key={destination.id}>
          <DestinationCard
            destination={destination}
            sizes="(min-width: 1280px) 340px, (min-width: 640px) 50vw, 100vw"
          />
        </li>
      ))}
    </ul>
  );
}
