"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/States";

/** Kegagalan memuat data pada area kerja; header/shell halaman tetap terkendali. */
export default function DataErrorState({
  title = "Data gagal dimuat",
  message,
  resetHref,
  resetLabel = "Kembali ke Ringkasan",
}: {
  title?: string;
  message?: string;
  resetHref: string;
  resetLabel?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <ErrorState
      className="rounded-2xl"
      icon={<AdminIcon name="alert" className="h-8 w-8" />}
      title={title}
      description={message ?? "Periksa koneksi Anda lalu coba lagi."}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={() => startTransition(() => router.refresh())} disabled={pending}>
            <AdminIcon name="refresh" className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            {pending ? "Memuat ulang…" : "Coba lagi"}
          </Button>
          <Link href={resetHref} className={buttonClasses({ variant: "outline" })}>
            {resetLabel}
          </Link>
        </div>
      }
    />
  );
}
