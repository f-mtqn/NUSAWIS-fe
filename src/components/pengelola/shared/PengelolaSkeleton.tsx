import { Skeleton } from "@/components/ui/States";

function PageHeaderSkeleton() {
  return (
    <div className="mb-6 space-y-2 sm:mb-8">
      <Skeleton className="h-3 w-40" />
      <Skeleton className="h-8 w-52 sm:h-9" />
      <Skeleton className="h-4 w-full max-w-md" />
    </div>
  );
}

function ContextSkeleton() {
  return <Skeleton className="h-[6.5rem] w-full rounded-2xl" />;
}

function KpiSkeletons({ count, className }: { count: number; className: string }) {
  return (
    <div className={className}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-32 rounded-2xl sm:h-36" />
      ))}
    </div>
  );
}

function ChartSkeleton({ height = "h-56" }: { height?: string }) {
  return (
    <Skeleton className={`${height} w-full rounded-2xl`} />
  );
}

export function RingkasanSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat ringkasan" className="space-y-5">
      <PageHeaderSkeleton />
      <ContextSkeleton />
      <Skeleton className="h-4 w-52" />
      <KpiSkeletons count={4} className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" />
      <Skeleton className="h-6 w-24 rounded-full" />
      <ChartSkeleton />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
      <Skeleton className="h-14 w-full rounded-xl" />
    </div>
  );
}

export function VisitorEntrySkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat input pengunjung" className="space-y-5">
      <PageHeaderSkeleton />
      <ContextSkeleton />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  );
}

export function UpdateInfoSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat informasi destinasi" className="space-y-5">
      <PageHeaderSkeleton />
      <ContextSkeleton />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-96 rounded-2xl" />
      <Skeleton className="h-80 rounded-2xl" />
      <Skeleton className="h-12 w-64 rounded-xl" />
    </div>
  );
}

export function VerificationSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat verifikasi usaha" className="space-y-5">
      <PageHeaderSkeleton />
      <ContextSkeleton />
      <Skeleton className="h-[26rem] rounded-2xl" />
      <Skeleton className="h-5 w-full max-w-lg" />
    </div>
  );
}

export function StatisticsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat statistik" className="space-y-5">
      <PageHeaderSkeleton />
      <ContextSkeleton />
      <Skeleton className="h-48 rounded-2xl" />
      <KpiSkeletons count={3} className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4" />
      <ChartSkeleton />
      <Skeleton className="h-14 w-full rounded-xl" />
      <Skeleton className="h-64 rounded-2xl" />
      <ChartSkeleton height="h-60" />
      <Skeleton className="h-4 w-full max-w-2xl" />
    </div>
  );
}
