import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";

/** Placeholder saat daftar destinasi pertama kali dimuat. */
export default function DestinationsSkeleton() {
  return (
    <div role="status" aria-label="Memuat daftar destinasi" className="space-y-6">
      <Card className="space-y-4 p-4 sm:p-6">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-11 w-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-10 w-28 rounded-full" />
          ))}
        </div>
      </Card>
      <Card className="space-y-3 p-4 sm:p-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-24 w-full rounded-xl" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </Card>
      <span className="sr-only">Memuat…</span>
    </div>
  );
}
