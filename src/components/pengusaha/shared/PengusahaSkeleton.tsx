import { Skeleton } from "@/components/ui/States";

function HeaderSkeleton() {
  return (
    <div className="mb-6 space-y-2 sm:mb-8">
      <Skeleton className="h-3 w-44" />
      <Skeleton className="h-8 w-56 sm:h-9" />
      <Skeleton className="h-4 w-full max-w-md" />
    </div>
  );
}

function BannerSkeleton() {
  return <Skeleton className="h-12 w-full rounded-xl" />;
}

export function RingkasanSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat ringkasan usaha" className="space-y-5">
      <HeaderSkeleton />
      <BannerSkeleton />
      <Skeleton className="h-[22rem] rounded-2xl" />
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-32 rounded-2xl sm:h-36" />
        ))}
      </div>
      <Skeleton className="h-44 rounded-2xl" />
      <Skeleton className="h-5 w-full max-w-xl" />
    </div>
  );
}

export function ProfilSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat profil usaha" className="space-y-5">
      <HeaderSkeleton />
      <BannerSkeleton />
      <Skeleton className="h-[42rem] rounded-2xl" />
    </div>
  );
}

export function ProdukSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat produk dan jasa" className="space-y-5">
      <HeaderSkeleton />
      <BannerSkeleton />
      <div className="flex flex-wrap items-center gap-3">
        <Skeleton className="h-11 w-40 rounded-lg" />
        <Skeleton className="h-4 w-48" />
      </div>
      <Skeleton className="h-[24rem] rounded-2xl" />
      <Skeleton className="h-5 w-full max-w-lg" />
    </div>
  );
}

export function GaleriSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat galeri foto" className="space-y-5">
      <HeaderSkeleton />
      <BannerSkeleton />
      <Skeleton className="h-64 rounded-2xl" />
      <Skeleton className="h-[26rem] rounded-2xl" />
    </div>
  );
}
