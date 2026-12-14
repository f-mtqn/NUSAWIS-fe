/**
 * Kontrak data area Pengelola Wisata.
 *
 * Bentuk ini dipakai bersama oleh mock (src/mocks/pengelola), service layer
 * (src/services/pengelola), dan komponen UI. Saat backend siap, hanya service
 * yang berubah — komponen tetap menerima data lewat props.
 *
 * Tipe generik yang sudah ada di area Admin (Paginated, DailyValue, CrowdLevel,
 * BusinessSubmissionStatus, StatisticsPeriod) dipakai ulang agar tidak ada
 * duplikasi kontrak domain. Semua tanggal berupa string ISO 8601.
 */
import type {
  BusinessStatusFilter,
  BusinessSubmissionStatus,
  CrowdLevel,
  DailyValue,
  Paginated,
  ReferenceOption,
  StatisticsPeriod,
} from "./admin";

/* ---------- Akun & destinasi ---------- */

export interface PengelolaProfile {
  id: string;
  name: string;
  role: "PENGELOLA";
  /** Jumlah destinasi yang ditugaskan saat ini */
  assignmentCount: number;
}

/** Destinasi pada pemilih "Destinasi yang Anda kelola". */
export interface AssignedDestination {
  id: string;
  name: string;
}

export interface ManagedDestination extends AssignedDestination {
  /** "Objek Wisata" */
  category: string;
  /** "Taman rekreasi alam" */
  categoryNote: string;
  /** "Kecamatan Aruna" */
  district: string;
  address: string;
  capacity: number;
  rating: { average: number; reviewCount: number };
}

/* ---------- Keramaian ---------- */

export interface CrowdRule {
  /** SEPI < quietBelow */
  quietBelow: number;
  /** RAMAI > busyAbove */
  busyAbove: number;
}

export interface CrowdSnapshot {
  current: number;
  capacity: number;
  /** Kapasitas terisi dalam persen (dibulatkan) */
  percent: number;
  level: CrowdLevel;
  /** Tempat yang masih tersedia */
  available: number;
  updatedAt: string;
}

/* ---------- Ringkasan ---------- */

export interface RingkasanData {
  destination: ManagedDestination;
  assigned: AssignedDestination[];
  updatedAt: string;
  metrics: {
    current: number;
    capacity: number;
    percent: number;
    level: CrowdLevel;
    available: number;
    rating: { average: number; reviewCount: number };
  };
  visits: {
    period: StatisticsPeriod;
    daily: DailyValue[];
    total: number;
  };
  today: {
    /** "YYYY-MM-DD" WIB */
    date: string;
    updatedAt: string;
    entries: number;
    exits: number;
    inside: number;
  };
  pending: {
    total: number;
    latest?: {
      businessName: string;
      status: BusinessSubmissionStatus;
      submittedAt: string;
    };
  };
}

/* ---------- Input Pengunjung ---------- */

export type VisitorEntryType = "MASUK" | "KELUAR";

export interface VisitorLogEntry {
  id: string;
  /** ISO 8601 WIB */
  at: string;
  type: VisitorEntryType;
  count: number;
  recorder: string;
}

export interface VisitorLogTotals {
  entries: number;
  exits: number;
  inside: number;
}

export interface VisitorLogResult extends Paginated<VisitorLogEntry> {
  destinationId: string;
  /** "YYYY-MM-DD" WIB */
  date: string;
  updatedAt: string;
  totals: VisitorLogTotals;
}

export interface VisitorEntryInput {
  destinationId: string;
  type: VisitorEntryType;
  count: number;
}

export type VisitorEntryResult =
  | {
      ok: true;
      entry: VisitorLogEntry;
      totals: VisitorLogTotals;
      crowd: CrowdSnapshot;
    }
  | { ok: false; message: string };

/* ---------- Update Info Wisata ---------- */

export interface DestinationPhotoSlot {
  id: string;
  url: string;
  caption: string;
  fileName: string;
}

export interface DestinationInfo extends ManagedDestination {
  description: string;
  /** "Setiap hari (Senin–Minggu)" */
  operatingDays: string;
  hours: { open: string; close: string };
  contact: string;
  price: { min: number; max: number };
  /** Seluruh opsi fasilitas yang bisa dipilih */
  facilityOptions: ReferenceOption[];
  facilityIds: string[];
  photos: DestinationPhotoSlot[];
  /** Terakhir disimpan (ISO 8601 WIB) */
  savedAt: string;
}

export interface DestinationInfoInput {
  destinationId: string;
  description: string;
  operatingDays: string;
  hours: { open: string; close: string };
  contact: string;
  price: { min: number; max: number };
  facilityIds: string[];
}

export type DestinationInfoErrors = Partial<
  Record<"description" | "operatingDays" | "open" | "close" | "contact" | "priceMin" | "priceMax", string>
>;

export type SaveDestinationInfoResult =
  | { ok: true; savedAt: string }
  | { ok: false; errors: DestinationInfoErrors; message?: string };

/* ---------- Verifikasi Usaha ---------- */

export interface BusinessSubmissionRow {
  id: string;
  businessName: string;
  /** "Kuliner" */
  category: string;
  ownerName: string;
  submittedAt: string;
  status: BusinessSubmissionStatus;
}

export interface BusinessSubmissionQuery {
  destinationId: string;
  status: BusinessStatusFilter;
  page?: number;
}

export interface BusinessSubmissionListResult extends Paginated<BusinessSubmissionRow> {
  statusCounts: Record<BusinessSubmissionStatus | "ALL", number>;
  /** Seluruh pengajuan terkait destinasi, tanpa filter status */
  scopeTotal: number;
}

export interface BusinessSubmissionDetail extends BusinessSubmissionRow {
  description: string;
  address: string;
  phone: string;
  owner: { name: string; email: string };
  photos: { id: string; url: string; caption: string }[];
  destinationName: string;
  decision?: {
    status: Exclude<BusinessSubmissionStatus, "PENDING">;
    decidedAt: string;
    reason?: string;
  };
}

/** Pratinjau keputusan di modal — hanya state UI, tidak mengubah data. */
export type BusinessDecisionPreview =
  | { decision: "APPROVED" }
  | { decision: "REJECTED"; reason: string };

/* ---------- Statistik ---------- */

export interface SearchTermRow {
  term: string;
  count: number;
  /** Proporsi terhadap total pencarian (persen, 1 desimal di UI) */
  share: number;
}

export interface PengelolaStatistics {
  destinationId: string;
  period: StatisticsPeriod;
  /** Batas data yang tersedia untuk input tanggal */
  availableRange: StatisticsPeriod;
  updatedAt: string;
  /** Pengunjung di dalam destinasi saat ini (bukan total kunjungan periode) */
  currentVisitors: number;
  kpis: {
    visits: number;
    searches: number;
    rating: { average: number; reviewCount: number };
  };
  visitsDaily: DailyValue[];
  searchTerms: SearchTermRow[];
  searchTotal: number;
  ratingTrend: { date: string; value: number }[];
}
