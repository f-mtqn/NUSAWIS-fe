"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import { ErrorState, Skeleton } from "@/components/ui/States";

/** Kerangka halaman builder saat data dimuat. */
export function ItineraryBuilderSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-4 w-44" />
      <Skeleton className="mt-5 h-10 w-64" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <Skeleton className="mt-4 h-5 w-36" />

      <Skeleton className="mt-6 h-52 rounded-2xl" />

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="h-11 w-48 rounded-full" />
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-11 w-40 rounded-full" />
          <Skeleton className="h-12 rounded-xl" />
        </div>
        <div className="lg:col-span-4">
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/** Builder gagal dimuat. */
export function ItineraryBuilderError({ message }: { message?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <ErrorState
      className="rounded-2xl"
      icon={<PublicIcon name="alert" className="h-8 w-8" />}
      title="Itinerary gagal dimuat"
      description={message ?? "Periksa koneksi Anda lalu coba lagi."}
      action={
        <Button
          className="rounded-full"
          onClick={() => startTransition(() => router.refresh())}
          disabled={pending}
        >
          <PublicIcon name="refresh" className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          {pending ? "Memuat ulang…" : "Coba lagi"}
        </Button>
      }
    />
  );
}
