import type { Metadata } from "next";
import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import PengelolaPageHeader from "@/components/pengelola/shell/PengelolaPageHeader";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";

export const metadata: Metadata = { title: "Profil akun" };

/** Tautan "Profil akun" pada sidebar — halaman pendukung di luar 5 view utama. */
export default function PengelolaProfilePage() {
  return (
    <>
      <PengelolaPageHeader
        title="Profil akun"
        description="Kelola nama, kontak, dan kata sandi akun pengelola Anda."
      />
      <Card className="flex flex-col items-center rounded-2xl px-6 py-12 text-center sm:py-16">
        <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary">
          <AdminIcon name="user" className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-ink">Halaman sedang disiapkan</h2>
        <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
          Fitur Profil akun belum tersedia pada rancangan ini. Navigasi sudah terhubung sehingga halaman bisa langsung
          diisi pada tahap berikutnya.
        </p>
        <Link
          href={PENGELOLA_ROUTES.summary}
          className={buttonClasses({ variant: "outline", className: "mt-6" })}
        >
          <AdminIcon name="arrowLeft" className="h-4 w-4" />
          Kembali ke Ringkasan
        </Link>
      </Card>
    </>
  );
}
