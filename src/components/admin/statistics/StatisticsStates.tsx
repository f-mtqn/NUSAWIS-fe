"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState, Skeleton } from "@/components/ui/States";

function ChartSkeleton({ bars = false }: { bars?: boolean }) {
  return (
    <Card className="space-y-4 p-4 sm:p-6">
      <Skeleton className="h-6 w-44" />
      <Skeleton className="h-4 w-64 max-w-full" />
      {bars ? (
        <div className="space-y-4 pt-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-7" />
          ))}
        </div>
      ) : (
        <Skeleton className="h-44 sm:h-56" />
      )}
    </Card>
  );
}

/** Kerangka saat statistik dimuat (bentuk mengikuti tata letak akhir). */
export function StatisticsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat statistik" className="space-y-4 sm:space-y-6">
      <Card className="space-y-4 p-4 sm:p-6">
        <Skeleton className="h-6 w-52" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[1fr_1fr_auto_auto] lg:items-end">
          <Skeleton className="col-span-2 h-[4.25rem] sm:col-span-1" />
          <Skeleton className="col-span-2 h-[4.25rem] sm:col-span-1" />
          <Skeleton className="h-11 lg:w-40" />
          <Skeleton className="h-11 lg:w-28" />
        </div>
        <Skeleton className="h-4 w-full max-w-xl" />
      </Card>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">
        <ChartSkeleton />
        <ChartSkeleton bars />
      </div>
      <Card className="space-y-3 p-4 sm:p-6">
        <Skeleton className="h-6 w-48" />
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </Card>
    </div>
  );
}

/** Statistik gagal dimuat; header halaman tetap tampil. */
export function StatisticsErrorState({ message, resetHref }: { message?: string; resetHref: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <ErrorState
      icon={<AdminIcon name="alert" className="h-8 w-8" />}
      title="Statistik gagal dimuat"
      description={message ?? "Periksa koneksi Anda lalu coba lagi."}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={() => startTransition(() => router.refresh())} disabled={pending}>
            <AdminIcon name="refresh" className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            {pending ? "Memuat ulang…" : "Coba lagi"}
          </Button>
          <Link href={resetHref} className={buttonClasses({ variant: "outline" })}>
            Kembali ke 7 hari terakhir
          </Link>
        </div>
      }
    />
  );
}
