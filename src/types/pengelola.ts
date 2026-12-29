import type { CrowdLevel, DailyValue, ReferenceOption, StatisticsPeriod } from "./admin";

/* ---------- Akun & destinasi ---------- */

export interface AssignedDestination {
  id: string;
  name: string;
}

export interface ManagedDestination extends AssignedDestination {
  category: string;
  district: string;
  address: string;
  rating: { average: number | null; reviewCount: number };
  crowd: CrowdSnapshot;
}

/* ---------- Keramaian ---------- */

export interface CrowdRule {
  quietBelow: number;
  busyAbove: number;
}

export interface CrowdSnapshot {
  current: number;
  entries: number;
  exits: number;
  capacity: number | null;
  percent: number | null;
  level: CrowdLevel | null;
  updatedAt: string | null;
}

/* ---------- Ringkasan ---------- */

export interface RingkasanData {
  destination: ManagedDestination;
  today: string;
  visits: {
    period: StatisticsPeriod;
    daily: DailyValue[];
    total: number;
  };
  pending: {
    total: number;
    oldest?: { businessName: string; category: string; submittedAt: string };
  };
}

/* ---------- Input Pengunjung ---------- */

export type VisitorEntryType = "MASUK" | "KELUAR";

export interface VisitorLogEntry {
  id: string;
  at: string;
  type: VisitorEntryType;
  count: number;
  recorder: string;
}

export interface VisitorDayLog {
  date: string;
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
  operatingDays: number[];
  hours: { open: string; close: string } | null;
  variedHours?: string;
  contact: string;
  price: { min: number | null; max: number | null };
  facilityOptions: ReferenceOption[];
  facilityIds: string[];
  photos: ManagedPhoto[];
  savedAt: string;
}

export interface DestinationInfoInput {
  destinationId: string;
  description: string;
  operatingDays: number[];
  hours: { open: string; close: string };
  contact: string;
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
  availableRange: StatisticsPeriod;
  visits: number;
  visitsDaily: DailyValue[];
  pageViews: number | null;
}

export interface SearchTermRow {
  term: string;
  count: number;
  share: number;
}

export interface RatingTrendPoint {
  date: string;
  value: number;
}
