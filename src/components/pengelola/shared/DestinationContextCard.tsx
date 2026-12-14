import { Card } from "@/components/ui/Card";
import type { AssignedDestination } from "@/types/pengelola";
import DestinationSelect from "./DestinationSelect";

/** Kartu konteks destinasi yang tampil di atas setiap halaman pengelola. */
export default function DestinationContextCard({
  destinations,
  currentId,
}: {
  destinations: AssignedDestination[];
  currentId: string;
}) {
  return (
    <Card className="rounded-2xl border-slate-200 px-4 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:px-5 sm:py-4">
      <p className="text-sm text-muted">Destinasi yang Anda kelola</p>
      <div className="mt-0.5">
        <DestinationSelect destinations={destinations} currentId={currentId} />
      </div>
      <p className="mt-1 text-xs text-muted">Hanya destinasi yang ditugaskan kepada Anda.</p>
    </Card>
  );
}
