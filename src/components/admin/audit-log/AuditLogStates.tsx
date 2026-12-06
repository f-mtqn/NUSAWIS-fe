"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState, Skeleton } from "@/components/ui/States";
import { ReadOnlyNotice } from "./shared";

/** Kerangka saat riwayat dimuat (bentuk mengikuti filter + daftar). */
export function AuditLogSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat riwayat perubahan" className="space-y-6">
      <ReadOnlyNotice />
      <Card className="space-y-4 p-4 sm:p-6">
        <Skeleton className="h-6 w-40" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-12">
          <Skeleton className="h-[4.25rem] sm:col-span-2 xl:col-span-4" />
          <Skeleton className="h-[4.25rem] xl:col-span-2" />
          <Skeleton className="h-[4.25rem] xl:col-span-2" />
          <Skeleton className="h-[4.25rem] sm:col-span-2 xl:col-span-4" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-36" />
          <Skeleton className="h-11 w-28" />
        </div>
      </Card>
      <Card className="space-y-3 p-4 sm:p-6">
        <Skeleton className="h-6 w-48" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
        <Skeleton className="h-4 w-72 max-w-full" />
      </Card>
    </div>
  );
}

/** Riwayat gagal dimuat; header halaman tetap tampil. */
export function AuditLogErrorState({ message, resetHref }: { message?: string; resetHref: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div className="space-y-6">
      <ReadOnlyNotice />
      <ErrorState
        icon={<AdminIcon name="alert" className="h-8 w-8" />}
        title="Riwayat perubahan gagal dimuat"
        description={message ?? "Periksa koneksi Anda lalu coba lagi. Tidak ada catatan yang terpengaruh."}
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
    </div>
  );
}
