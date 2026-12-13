"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import { ErrorState, Skeleton } from "@/components/ui/States";

/** Kerangka halaman rekomendasi umum. */
export function RecommendationGeneralSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-4 w-44" />
      <Skeleton className="mt-5 h-10 w-80 max-w-full" />
      <Skeleton className="mt-3 h-4 w-[36rem] max-w-full" />
      <Skeleton className="mt-6 h-44 rounded-2xl" />
      <Skeleton className="mt-10 h-7 w-64" />
      <Skeleton className="mt-3 h-4 w-72 max-w-full" />
      <div className="mt-5 flex flex-wrap gap-2">
        <Skeleton className="h-11 w-28 rounded-full" />
        <Skeleton className="h-11 w-36 rounded-full" />
        <Skeleton className="h-11 w-36 rounded-full" />
      </div>
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <Skeleton key={item} className="h-80 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

/** Kerangka halaman rekomendasi personal. */
export function RecommendationPersonalSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-4 w-52" />
      <Skeleton className="mt-5 h-10 w-72 max-w-full" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <Skeleton className="mt-6 h-20 rounded-xl" />
      <Skeleton className="mt-8 h-7 w-80 max-w-full" />
      <Skeleton className="mt-3 h-4 w-[42rem] max-w-full" />
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <Skeleton key={item} className="h-[26rem] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

/** Rekomendasi gagal dimuat. */
export function RecommendationError({ title, message }: { title: string; message?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <ErrorState
      className="rounded-2xl"
      icon={<PublicIcon name="alert" className="h-8 w-8" />}
      title={title}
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
