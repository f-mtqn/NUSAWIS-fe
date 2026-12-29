import DestinationCard from "@/components/public/destination/DestinationCard";
import type { DestinationCardItem, ExploreGroup } from "@/types/public";

/** Hasil berurutan dengan kelompok yang sama digabung; urutannya sudah diatur backend. */
function toGroups(items: DestinationCardItem[], groupBy: ExploreGroup) {
  const groups: { id: string; name: string; items: DestinationCardItem[] }[] = [];
  for (const item of items) {
    const { id, name } = item[groupBy];
    const last = groups[groups.length - 1];
    if (last?.id === id) last.items.push(item);
    else groups.push({ id, name: groupBy === "district" ? `Kecamatan ${name}` : name, items: [item] });
  }
  return groups;
}

/** Grid hasil: 1 / 2 / 3 kolom (mobile / tablet / desktop), opsional dengan judul per kelompok. */
export default function ResultsGrid({ items, groupBy }: { items: DestinationCardItem[]; groupBy?: ExploreGroup }) {
  if (!groupBy) return <CardGrid items={items} />;
  return (
    <div className="space-y-8">
      {toGroups(items, groupBy).map((group) => (
        <section key={group.id} aria-labelledby={`kelompok-${group.id}`}>
          <h3 id={`kelompok-${group.id}`} className="mb-3 text-lg font-semibold text-ink">
            {group.name}
          </h3>
          <CardGrid items={group.items} />
        </section>
      ))}
    </div>
  );
}

function CardGrid({ items }: { items: DestinationCardItem[] }) {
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
