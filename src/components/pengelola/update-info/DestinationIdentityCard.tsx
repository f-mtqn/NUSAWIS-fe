import { Card } from "@/components/ui/Card";
import type { ManagedDestination } from "@/types/pengelola";

/** Identitas destinasi yang tidak dapat diubah dari panel pengelola. */
export default function DestinationIdentityCard({ destination }: { destination: ManagedDestination }) {
  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Identitas destinasi</h2>
      <p className="mt-3 text-xl font-semibold tracking-tight text-ink">{destination.name}</p>
      <p className="mt-2 text-sm text-ink">
        {destination.category} · {destination.categoryNote} · {destination.district}
      </p>
      <p className="mt-2 text-sm text-muted">{destination.address}</p>
      <p className="mt-4 rounded-lg border border-slate-200 bg-surface px-3 py-2 text-xs leading-relaxed text-muted">
        Identitas destinasi tetap. Anda hanya mengubah informasi destinasi terpilih.
      </p>
    </Card>
  );
}
