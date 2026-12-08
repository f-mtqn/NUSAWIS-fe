import Container from "@/components/layouts/Container";
import { Skeleton } from "@/components/ui/States";
import HomeTopBand from "./HomeTopBand";

/** Kerangka saat data Beranda dimuat (?simulate=slow). Bentuknya meniru HomeView. */
export default function HomeSkeleton() {
  return (
    <div className="overflow-x-hidden" aria-busy="true" aria-live="polite">
      <span className="sr-only">Memuat beranda…</span>
      <HomeTopBand>
        <Skeleton className="h-14 rounded-full" />
        <Skeleton className="min-h-[26rem] rounded-3xl sm:min-h-[30rem] lg:min-h-[37.5rem]" />
        <div className="flex gap-3 overflow-hidden md:grid md:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex w-[6.5rem] shrink-0 flex-col items-center gap-2 py-3 md:w-auto">
              <Skeleton className="h-7 w-7 rounded-lg" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          ))}
        </div>
      </HomeTopBand>

      <Container className="py-12 sm:py-14 lg:py-16">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-3 h-4 w-80 max-w-full" />
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200/80 p-2.5">
              <Skeleton className="aspect-[16/10] rounded-xl" />
              <div className="space-y-2 px-1.5 pb-1.5 pt-3.5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <div className="flex justify-between pt-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
