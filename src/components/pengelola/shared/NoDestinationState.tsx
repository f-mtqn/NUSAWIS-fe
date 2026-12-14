import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";

/** Ditampilkan bila akun pengelola belum memiliki penugasan destinasi. */
export default function NoDestinationState() {
  return (
    <EmptyState
      className="rounded-2xl border-slate-300 bg-white px-6 py-12"
      icon={<AdminIcon name="map" className="h-9 w-9" />}
      title="Belum ada destinasi yang ditugaskan"
      description="Akun Anda belum memiliki destinasi. Hubungi admin untuk menugaskan destinasi sebelum mencatat pengunjung atau memperbarui informasi."
      action={
        <Link href={PENGELOLA_ROUTES.publicSite} className={buttonClasses({ variant: "outline" })}>
          <AdminIcon name="arrowLeft" className="h-4 w-4" />
          Kembali ke situs utama
        </Link>
      }
    />
  );
}
