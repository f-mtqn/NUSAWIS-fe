"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import { ErrorState, Skeleton } from "@/components/ui/States";

/** Kerangka halaman daftar itinerary saat data dimuat. */
export function ItineraryListSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-4 w-44" />
      <Skeleton className="mt-5 h-10 w-56" />
      <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      <Skeleton className="mt-5 h-11 w-40 rounded-xl" />
      <Skeleton className="mt-6 h-[4.5rem] rounded-xl" />

      <div className="mt-6 space-y-3">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-56 rounded-2xl sm:h-48" />
        ))}
      </div>
    </div>
  );
}

/** Daftar itinerary gagal dimuat. */
export function ItineraryListError({ message }: { message?: string }) {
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
