/**
 * Tipe Dashboard Usaha (Pemilik Usaha). Pemilik usaha tetap akun USER (Wisatawan);
 * dashboard hanya terbuka untuk usaha yang sudah disetujui. Semua tanggal string ISO 8601.
 */
import type { BusinessSubmissionStatus, ReferenceOption } from "./admin";

/** Destinasi yang ditautkan peninjau saat menyetujui usaha. */
export interface LinkedDestination {
  id: string;
  slug: string;
  name: string;
  /** false = belum terbit, jadi belum punya halaman publik */
  published: boolean;
  /** Halaman destinasi dilihat, 30 hari terakhir */
  views30d: number;
}

export interface BusinessProfile {
  id: string;
  name: string;
  category: ReferenceOption;
  description: string;
  address: string;
  contact: string;
  ownerName: string;
  status: BusinessSubmissionStatus;
  /** Waktu usaha disetujui */
  approvedAt: string | null;
  destination: LinkedDestination | null;
}

/** Konteks yang dipakai semua halaman dashboard. */
export interface BusinessContext {
  business: BusinessProfile;
  counts: { products: number; photos: number };
}

/** Pengajuan terakhir bila dashboard belum terbuka. */
export interface PendingSubmission {
  name: string;
  status: BusinessSubmissionStatus;
  rejectReason: string | null;
}

export type BusinessAccess = { ok: true; context: BusinessContext } | { ok: false; submission: PendingSubmission | null };

export interface BusinessProfileInput {
  name: string;
  categoryId: string;
  address: string;
  contact: string;
  description: string;
}

export type BusinessProfileErrors = Partial<Record<keyof BusinessProfileInput, string>>;

export type SaveBusinessProfileResult =
  | { ok: true; savedAt: string }
  | { ok: false; errors: BusinessProfileErrors; message?: string };

/* ---------- Produk/Jasa ---------- */

export interface BusinessProduct {
  id: string;
  name: string;
  description: string;
  /** Rupiah; null = hubungi penjual */
  price: number | null;
  photoUrl?: string;
}

export interface BusinessProductInput {
  name: string;
  description: string;
  price: number | null;
}

export type BusinessProductErrors = Partial<Record<keyof BusinessProductInput | "photo", string>>;

export type BusinessProductMutationResult =
  | { ok: true; product: BusinessProduct }
  | { ok: false; errors: BusinessProductErrors; message?: string };

export type DeleteProductResult = { ok: true } | { ok: false; message: string };

/* ---------- Galeri Foto ---------- */

export interface BusinessGalleryPhoto {
  id: string;
  url: string;
  caption: string;
  sortOrder: number;
}

/* ---------- Pemilih destinasi (DestinationLinkDialog, belum dipasang) ---------- */

export interface LinkableDestination {
  id: string;
  slug: string;
  name: string;
  category: string;
  district: string;
  imageUrl?: string;
  imageAlt: string;
}
