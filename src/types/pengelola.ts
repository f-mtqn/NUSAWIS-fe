/**
 * Kontrak data area Pengelola Wisata, dipakai service layer (src/services/pengelola)
 * dan komponen UI. Tipe yang sudah ada di area Admin (DailyValue, CrowdLevel, pengajuan
 * usaha, StatisticsPeriod) dipakai ulang. Semua tanggal berupa string ISO 8601.
 */
import type { CrowdLevel, DailyValue, ReferenceOption, StatisticsPeriod } from "./admin";

/* ---------- Akun & destinasi ---------- */

/** Destinasi pada pemilih "Destinasi yang Anda kelola". */
export interface AssignedDestination {
  id: string;
  name: string;
}

export interface ManagedDestination extends AssignedDestination {
  /** "Objek Wisata" */
  category: string;
  /** "Tarogong Kaler" */
  district: string;
  address: string;
  /** Seluruh ulasan; average null = belum ada ulasan */
  rating: { average: number | null; reviewCount: number };
  crowd: CrowdSnapshot;
}

/* ---------- Keramaian ---------- */

/** Batas persen tingkat keramaian */
export interface CrowdRule {
  /** SEPI < quietBelow */
  quietBelow: number;
  /** RAMAI > busyAbove */
  busyAbove: number;
}

/** Keadaan hari ini (sejak 00.00 WIB), dihitung backend. */
export interface CrowdSnapshot {
  /** Pengunjung di dalam saat ini */
  current: number;
  entries: number;
  exits: number;
  /** null = kapasitas belum diisi, sehingga percent & level juga null */
  capacity: number | null;
  percent: number | null;
  level: CrowdLevel | null;
  /** null = belum ada pencatatan hari ini */
  updatedAt: string | null;
}

/* ---------- Ringkasan ---------- */

export interface RingkasanData {
  destination: ManagedDestination;
  /** "YYYY-MM-DD" WIB */
  today: string;
  visits: {
    period: StatisticsPeriod;
    daily: DailyValue[];
    total: number;
  };
  /** Pengajuan usaha PENDING di seluruh kabupaten (belum terikat destinasi) */
  pending: {
    total: number;
    /** Yang paling lama menunggu */
    oldest?: { businessName: string; category: string; submittedAt: string };
  };
}

/* ---------- Input Pengunjung ---------- */

export type VisitorEntryType = "MASUK" | "KELUAR";

export interface VisitorLogEntry {
  id: string;
  /** ISO 8601 */
  at: string;
  type: VisitorEntryType;
  count: number;
  recorder: string;
}

export interface VisitorDayLog {
  /** "YYYY-MM-DD" WIB */
  date: string;
  /** Terbaru lebih dahulu */
  entries: VisitorLogEntry[];
}

export interface VisitorEntryInput {
  destinationId: string;
  type: VisitorEntryType;
  count: number;
}

export type VisitorEntryResult =
  | { ok: true; entry: VisitorLogEntry; crowd: CrowdSnapshot }
  | { ok: false; message: string };

/* ---------- Update Info Wisata ---------- */

export interface ManagedPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface DestinationInfo extends ManagedDestination {
  description: string;
  /** Indeks hari buka, 0 = Senin */
  operatingDays: number[];
  hours: { open: string; close: string } | null;
  /** Terisi bila jam tersimpan berbeda antarhari */
  variedHours?: string;
  contact: string;
  /** null = belum diisi, 0 = gratis */
  price: { min: number | null; max: number | null };
  /** Seluruh opsi fasilitas yang bisa dipilih (id = nama) */
  facilityOptions: ReferenceOption[];
  facilityIds: string[];
  /** Foto pertama = foto utama */
  photos: ManagedPhoto[];
  /** Terakhir disimpan (ISO 8601) */
  savedAt: string;
}

export interface DestinationInfoInput {
  destinationId: string;
  description: string;
  operatingDays: number[];
  hours: { open: string; close: string };
  contact: string;
  /** null = kosong, NaN = isian tidak valid */
  price: { min: number | null; max: number | null };
  facilityIds: string[];
}

export type DestinationInfoErrors = Partial<
  Record<"description" | "operatingDays" | "open" | "close" | "contact" | "priceMin" | "priceMax" | "facilities", string>
>;

export type SaveDestinationInfoResult =
  | { ok: true; savedAt: string }
  | { ok: false; errors: DestinationInfoErrors; message?: string };

/* ---------- Statistik ---------- */

export interface PengelolaStatistics {
  period: StatisticsPeriod;
  /** Batas tanggal yang bisa dipilih */
  availableRange: StatisticsPeriod;
  /** Pengunjung masuk selama periode */
  visits: number;
  visitsDaily: DailyValue[];
  /** Halaman destinasi dibuka, 30 hari terakhir; null = tidak diketahui */
  pageViews: number | null;
}

/*
 * Dua tipe berikut dipakai SearchTermsCard & RatingTrendCard, yang BELUM DIPASANG karena
 * backend belum punya data kata kunci dan rating harian per destinasi.
 */
export interface SearchTermRow {
  term: string;
  count: number;
  /** Proporsi terhadap total pencarian (persen, 1 desimal di UI) */
  share: number;
}

export interface RatingTrendPoint {
  date: string;
  value: number;
}
