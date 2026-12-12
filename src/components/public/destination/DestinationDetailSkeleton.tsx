import { Skeleton } from "@/components/ui/States";

/** Kerangka halaman detail saat data dimuat (mode simulasi loading). */
export default function DestinationDetailSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-5 w-44" />
      <Skeleton className="mt-4 h-10 w-3/4 max-w-lg" />
      <Skeleton className="mt-3 h-4 w-56" />
      <Skeleton className="mt-2 h-4 w-72 max-w-full" />

      <div className="mt-6 grid gap-2 lg:h-[27rem] lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:h-[30rem]">
        <Skeleton className="aspect-[16/10] rounded-2xl sm:aspect-[16/9] lg:aspect-auto lg:h-full" />
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-2 lg:grid-rows-2">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="aspect-square rounded-xl lg:aspect-auto lg:h-full" />
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-5 lg:col-span-8">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-7 w-32" />
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-11 w-28 rounded-full" />
            ))}
          </div>
          <Skeleton className="h-40 rounded-2xl" />
        </div>
        <div className="space-y-5 lg:col-span-4">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
