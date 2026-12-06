"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState, Skeleton } from "@/components/ui/States";

/** Kerangka saat daftar akun dimuat. */
export function AccountsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat daftar akun" className="space-y-6">
      <Card className="space-y-4 p-4 sm:p-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-11 w-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
        <Skeleton className="h-11 w-56" />
      </Card>
      <Skeleton className="h-12 w-full rounded-lg" />
      <Card className="space-y-3 p-4 sm:p-6">
        <Skeleton className="h-6 w-36" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </Card>
    </div>
  );
}

/** Daftar akun gagal dimuat; header halaman tetap tampil. */
export function AccountsErrorState({ message, resetHref }: { message?: string; resetHref: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <ErrorState
      icon={<AdminIcon name="alert" className="h-8 w-8" />}
      title="Daftar akun gagal dimuat"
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
