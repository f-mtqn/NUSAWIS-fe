/** Halaman tujuan tautan "Buka …" di panel rincian; komponen tidak tahu path-nya. */
export interface AuditLogRoutes {
  /** Kelola Destinasi; destinasi dibuka lewat ?tinjau=<id> */
  destinations: string;
  /** Kelola Akun & Peran; akun dibuka lewat ?lihat=<id> */
  accounts: string;
  /** Verifikasi Usaha; pengajuan dibuka lewat ?tinjau=<id> */
  businessVerification: string;
  /** Kelola Kategori & Data Dasar; tab dipilih lewat ?tab= */
  masterData: string;
}

export type AuditFeedback = { tone: "warning" | "error"; text: string };
