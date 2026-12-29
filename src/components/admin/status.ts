import type { BadgeTone } from "@/components/ui/StatusBadge";
import type { BusinessSubmissionStatus, DestinationStatus } from "@/types/admin";

/** Pemetaan status domain → tampilan badge. Satu tempat untuk seluruh admin. */
export const DESTINATION_STATUS_META: Record<
  DestinationStatus,
  { label: string; tone: BadgeTone; hint: string; /** Keterangan singkat untuk legenda */ short: string }
> = {
  DRAFT: { label: "DRAFT", tone: "warning", hint: "Data masih disusun, belum diverifikasi.", short: "belum selesai" },
  VERIFIED: { label: "VERIFIED", tone: "primary", hint: "Sudah diverifikasi, menunggu diterbitkan.", short: "terverifikasi" },
  PUBLISHED: { label: "PUBLISHED", tone: "success", hint: "Tampil untuk wisatawan.", short: "tampil di situs publik" },
};

export const DESTINATION_STATUS_ORDER: DestinationStatus[] = ["DRAFT", "VERIFIED", "PUBLISHED"];

export const BUSINESS_STATUS_META: Record<
  BusinessSubmissionStatus,
  { label: string; tone: BadgeTone; hint: string; /** Keterangan singkat untuk legenda */ short: string }
> = {
  PENDING: { label: "PENDING", tone: "warning", hint: "Menunggu keputusan pengelola atau admin.", short: "menunggu" },
  APPROVED: {
    label: "APPROVED",
    tone: "success",
    hint: "Disetujui; pemilik tercatat sebagai Pelaku Usaha.",
    short: "disetujui",
  },
  REJECTED: { label: "REJECTED", tone: "danger", hint: "Ditolak; alasan dapat dibaca pemilik.", short: "ditolak" },
};
