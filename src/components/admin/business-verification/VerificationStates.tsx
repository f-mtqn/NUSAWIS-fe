"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState, Skeleton } from "@/components/ui/States";

/** Kerangka saat pengajuan usaha dimuat. */
export function VerificationSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat pengajuan usaha" className="space-y-6">
      <Card className="space-y-4 p-4 sm:p-6">
        <Skeleton className="h-6 w-48" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-[4.25rem]" />
          <Skeleton className="h-[4.25rem]" />
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-28" />
          ))}
        </div>
        <Skeleton className="h-4 w-72 max-w-full" />
      </Card>
      <Card className="space-y-3 p-4 sm:p-6">
        <Skeleton className="h-6 w-52" />
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
        <Skeleton className="h-4 w-64 max-w-full" />
      </Card>
    </div>
  );
}

/** Pengajuan gagal dimuat; header halaman tetap tampil. */
export function VerificationErrorState({ message, resetHref }: { message?: string; resetHref: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <ErrorState
      icon={<AdminIcon name="alert" className="h-8 w-8" />}
      title="Pengajuan usaha gagal dimuat"
      description={message ?? "Periksa koneksi Anda lalu coba lagi."}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={() => startTransition(() => router.refresh())} disabled={pending}>
            <AdminIcon name="refresh" className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            {pending ? "Memuat ulang…" : "Coba lagi"}
          </Button>
          <Link href={resetHref} className={buttonClasses({ variant: "outline" })}>
            Hapus filter
          </Link>
        </div>
      }
    />
  );
}
