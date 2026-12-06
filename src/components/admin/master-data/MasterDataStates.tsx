"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState, Skeleton } from "@/components/ui/States";

/** Kerangka saat data dasar dimuat: tab, kartu daftar, dan kotak referensi. */
export function MasterDataSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat data dasar" className="space-y-6">
      <div className="flex gap-4 border-b border-line pb-3">
        {["w-20", "w-24", "w-20", "w-36"].map((w, i) => (
          <Skeleton key={i} className={`h-6 ${w}`} />
        ))}
      </div>
      <Card className="space-y-4 p-4 sm:p-6">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-4 w-full max-w-lg" />
        <Skeleton className="h-24 w-full" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </Card>
      <Skeleton className="h-20 w-full rounded-xl" />
    </div>
  );
}

/** Data dasar gagal dimuat; header halaman tetap tampil. */
export function MasterDataErrorState({ message }: { message?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <ErrorState
      icon={<AdminIcon name="alert" className="h-8 w-8" />}
      title="Data dasar gagal dimuat"
      description={message ?? "Periksa koneksi Anda lalu coba lagi."}
      action={
        <Button onClick={() => startTransition(() => router.refresh())} disabled={pending}>
          <AdminIcon name="refresh" className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          {pending ? "Memuat ulang…" : "Coba lagi"}
        </Button>
      }
    />
  );
}
