/**
 * Kontrak data Dashboard Usaha (Pengusaha / Business Owner).
 *
 * Pemilik usaha tetap akun USER (Wisatawan); dashboard hanya muncul untuk usaha
 * yang sudah disetujui. Bentuk data dipakai bersama oleh mock, service layer, dan
 * komponen UI. Semua tanggal berupa string ISO 8601.
 */
import type { BusinessSubmissionStatus, ReferenceOption } from "./admin";

export interface PengusahaProfile {
  id: string;
  name: string;
  role: "USER";
  /** Jumlah usaha yang sudah disetujui (pintu masuk dashboard) */
  approvedBusinessCount: number;
}

export interface BusinessPhoto {
  id: string;
  url: string;
  alt: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
}

export interface LinkedDestination {
  id: string;
  slug: string;
  name: string;
  /** "Objek Wisata" */
  category: string;
  /** "Aruna" */
  district: string;
}

export interface BusinessProfile {
  /** id pengajuan usaha yang disetujui, mis. "usa-087" */
  id: string;
  /** slug halaman publik, mis. "warung-rasa-desa" */
  slug: string;
  name: string;
  category: ReferenceOption;
  description: string;
  address: string;
  contact: string;
  /** Kecamatan usaha, mis. "Aruna" */
  district: string;
  owner: { id: string; name: string };
  status: Extract<BusinessSubmissionStatus, "APPROVED">;
  /** Waktu usaha disetujui */
  approvedAt: string;
  destination: LinkedDestination | null;
  photo: BusinessPhoto | null;
  /** Profil terakhir diperbarui */
  updatedAt: string;
}

/** Konteks yang dipakai header + banner kepemilikan di semua view. */
export interface BusinessContext {
  profile: PengusahaProfile;
  business: BusinessProfile;
}

export interface BusinessDashboardSummary {
  metrics: {
    products: number;
    photos: number;
    statusLabel: string;
    statusCaption: string;
  };
  updatedAt: string;
}

export interface BusinessProfileInput {
  name: string;
  categoryId: string;
  address: string;
  contact: string;
  description: string;
  destinationId: string | null;
  photo: BusinessPhoto | null;
}

export type BusinessProfileErrors = Partial<
  Record<"name" | "categoryId" | "address" | "contact" | "description" | "photo", string>
>;

export type SaveBusinessProfileResult =
  | { ok: true; savedAt: string }
  | { ok: false; errors: BusinessProfileErrors; message?: string };

/* ---------- Produk/Jasa ---------- */

export interface BusinessProduct {
  id: string;
  name: string;
  description: string;
  /** Rupiah, bilangan bulat ≥ 0 */
  price: number;
  photo: BusinessPhoto | null;
}

export interface BusinessProductsData {
  items: BusinessProduct[];
  updatedAt: string;
}

export interface BusinessProductInput {
  name: string;
  description: string;
  price: number;
  photo: BusinessPhoto | null;
}

export type BusinessProductErrors = Partial<Record<"name" | "description" | "price" | "photo", string>>;

export type BusinessProductMutationResult =
  | { ok: true; items: BusinessProduct[]; updatedAt: string }
  | { ok: false; errors: BusinessProductErrors; message?: string };

/* ---------- Galeri Foto ---------- */

export interface BusinessGalleryPhoto extends BusinessPhoto {
  caption: string;
}

export interface BusinessGalleryData {
  items: BusinessGalleryPhoto[];
  updatedAt: string;
}

export type SaveBusinessGalleryResult =
  | { ok: true; items: BusinessGalleryPhoto[]; updatedAt: string }
  | { ok: false; message: string };

/* ---------- Pemilih destinasi ---------- */

export interface LinkableDestination extends LinkedDestination {
  imageUrl?: string;
  imageAlt: string;
}
