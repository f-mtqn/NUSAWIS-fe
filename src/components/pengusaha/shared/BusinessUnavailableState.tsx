import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import type { PendingSubmission } from "@/types/pengusaha";

/** Isi pesan mengikuti status pengajuan terakhir (null = belum pernah mengajukan). */
function describe(submission: PendingSubmission | null) {
  if (submission?.status === "PENDING") {
    return {
      title: "Pengajuan usaha sedang ditinjau",
      description: `${submission.name} sedang diverifikasi. Dashboard Usaha terbuka otomatis setelah pengajuan disetujui.`,
      action: "Lihat status pengajuan",
    };
  }
  if (submission?.status === "REJECTED") {
    return {
      title: "Pengajuan usaha ditolak",
      description: `${submission.name} belum dapat disetujui. ${submission.rejectReason ? `Alasan: ${submission.rejectReason}` : ""}`,
      action: "Ajukan lagi",
    };
  }
  return {
    title: "Belum ada usaha yang disetujui",
    description:
      "Dashboard Usaha terbuka setelah pengajuan usaha Anda disetujui. Sementara itu, Anda tetap dapat menggunakan NUSAWIS sebagai Wisatawan.",
    action: "Ajukan usaha",
  };
}

/** Ditampilkan bila akun belum memiliki usaha yang disetujui. */
export default function BusinessUnavailableState({ submission }: { submission: PendingSubmission | null }) {
  const { title, description, action } = describe(submission);
  return (
    <EmptyState
      className="rounded-2xl border-slate-300 bg-white px-6 py-12"
      icon={<AdminIcon name="store" className="h-9 w-9" />}
      title={title}
      description={description}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/profil" className={buttonClasses()}>
            {action}
          </Link>
          <Link href="/" className={buttonClasses({ variant: "outline" })}>
            <AdminIcon name="arrowLeft" className="h-4 w-4" />
            Kembali ke situs utama
          </Link>
        </div>
      }
    />
  );
}
