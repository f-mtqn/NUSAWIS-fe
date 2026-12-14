import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";

/** Ditampilkan bila akun tidak memiliki usaha yang disetujui (mis. data hilang). */
export default function BusinessUnavailableState() {
  return (
    <EmptyState
      className="rounded-2xl border-slate-300 bg-white px-6 py-12"
      icon={<AdminIcon name="store" className="h-9 w-9" />}
      title="Belum ada usaha yang disetujui"
      description="Dashboard Usaha terbuka setelah pengajuan usaha Anda disetujui admin. Sementara itu, Anda tetap dapat menggunakan NUSAWIS sebagai Wisatawan."
      action={
        <Link href="/" className={buttonClasses({ variant: "outline" })}>
          <AdminIcon name="arrowLeft" className="h-4 w-4" />
          Kembali ke situs utama
        </Link>
      }
    />
  );
}
