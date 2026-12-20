"use client";

import Link from "next/link";
import { useEffect } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/States";
import { ADMIN_HOME } from "@/lib/admin-navigation";

/** Error boundary area admin. Shell (sidebar/topbar) tetap tampil. */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Di production pesan error server disamarkan oleh Next.js, jadi hanya ditampilkan saat development
  const message =
    process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;

  return (
    <div className="py-6">
      <h1 className="sr-only">Terjadi kesalahan</h1>
      <ErrorState
        icon={<AdminIcon name="alert" className="h-8 w-8" />}
        title="Data gagal dimuat"
        description={message ?? "Periksa koneksi Anda lalu coba lagi."}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => retry()}>
              <AdminIcon name="refresh" className="h-4 w-4" />
              Coba lagi
            </Button>
            <Link href={ADMIN_HOME} className={buttonClasses({ variant: "outline" })}>
              Kembali ke Ringkasan
            </Link>
          </div>
        }
      />
    </div>
  );
}
