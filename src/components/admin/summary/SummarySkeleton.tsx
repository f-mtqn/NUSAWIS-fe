import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";

/** Kerangka loading yang mengikuti tata letak Ringkasan. */
export default function SummarySkeleton() {
  return (
    <div role="status" aria-label="Memuat ringkasan" className="space-y-4 sm:space-y-6">
      <Card className="space-y-3 p-5">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-6 w-72 max-w-full" />
        <Skeleton className="h-4 w-60 max-w-full" />
      </Card>

      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} className="space-y-3 p-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-40 max-w-full" />
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">
        {Array.from({ length: 2 }, (_, i) => (
          <Card key={i} className="space-y-4 p-5">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-24 w-full" />
          </Card>
        ))}
      </div>

      <Card className="space-y-4 p-5">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-56 w-full" />
      </Card>
      <span className="sr-only">Memuat ringkasan…</span>
    </div>
  );
}
