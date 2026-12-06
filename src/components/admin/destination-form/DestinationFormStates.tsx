"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState, Skeleton } from "@/components/ui/States";

/** Kerangka saat data referensi / detail sedang dimuat. */
export function DestinationFormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat form destinasi" className="xl:grid xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-6">
      <div className="space-y-6">
        {[3, 4, 5].map((rows, i) => (
          <Card key={i} className="space-y-5 p-4 sm:p-6">
            <Skeleton className="h-6 w-48" />
            {Array.from({ length: rows }, (_, r) => (
              <div key={r} className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-11 w-full" />
              </div>
            ))}
          </Card>
        ))}
      </div>
      <Skeleton className="hidden h-72 xl:block" />
    </div>
  );
}

/** ?ubah=<id> tidak ditemukan. */
export function DestinationNotFound({ id, backHref, createHref }: { id: string; backHref: string; createHref: string }) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center sm:py-16">
      <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-muted">
        <AdminIcon name="search" className="h-7 w-7" />
      </span>
      <h2 className="mt-4 text-lg font-semibold">Destinasi tidak ditemukan</h2>
      <p className="mt-1 max-w-md text-sm text-muted">
        Destinasi dengan id <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-ink">{id}</code> tidak ada
        atau sudah dihapus.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href={backHref} className={buttonClasses({ variant: "outline" })}>
          <AdminIcon name="arrowLeft" className="h-4 w-4" />
          Kembali ke Kelola Destinasi
        </Link>
        <Link href={createHref} className={buttonClasses()}>
          <AdminIcon name="plus" className="h-4 w-4" />
          Tambah destinasi baru
        </Link>
      </div>
    </Card>
  );
}

/** Data referensi form gagal dimuat. */
export function DestinationFormError({ message, backHref }: { message?: string; backHref: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <ErrorState
      icon={<AdminIcon name="alert" className="h-8 w-8" />}
      title="Form destinasi gagal dimuat"
      description={message ?? "Data referensi (kategori, kecamatan) tidak dapat diambil. Periksa koneksi lalu coba lagi."}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={() => startTransition(() => router.refresh())} disabled={pending}>
            <AdminIcon name="refresh" className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            {pending ? "Memuat ulang…" : "Coba lagi"}
          </Button>
          <Link href={backHref} className={buttonClasses({ variant: "outline" })}>
            Kembali ke Kelola Destinasi
          </Link>
        </div>
      }
    />
  );
}
