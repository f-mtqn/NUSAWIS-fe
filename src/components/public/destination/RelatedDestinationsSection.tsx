import PublicIcon from "@/components/public/PublicIcon";
import DestinationCard from "@/components/public/destination/DestinationCard";
import { EmptyState } from "@/components/ui/States";
import type { DestinationCardItem } from "@/types/public";

/** Grid kartu destinasi untuk "Usaha terkait" dan "Wisata serupa". */
export default function RelatedDestinationsSection({
  id,
  title,
  description,
  items,
  emptyTitle = "Belum ada rekomendasi",
  emptyDescription,
}: {
  id: string;
  title: string;
  description: string;
  items: DestinationCardItem[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  return (
    <section aria-labelledby={id} className="mt-12 border-t border-slate-200/70 pt-10">
      <h2 id={id} className="text-xl font-semibold tracking-tight text-ink">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted">{description}</p>

      {items.length > 0 ? (
        <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((destination) => (
            <li key={destination.id}>
              <DestinationCard
                destination={destination}
                sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          className="mt-5 rounded-2xl py-10"
          icon={<PublicIcon name="sparkle" className="h-8 w-8" />}
          title={emptyTitle}
          description={emptyDescription}
        />
      )}
    </section>
  );
}
