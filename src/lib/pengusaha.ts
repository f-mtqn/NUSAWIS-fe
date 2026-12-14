/**
 * Logika murni Dashboard Usaha: parameter simulasi, validasi form/berkas, dan
 * operasi urutan galeri. Tanpa React / sumber data — dipakai klien & Server Action.
 */
import type {
  BusinessGalleryPhoto,
  BusinessPhoto,
  BusinessProductErrors,
  BusinessProductInput,
  BusinessProfileErrors,
  BusinessProfileInput,
} from "@/types/pengusaha";

/* ---------- Simulasi ---------- */

export const PENGUSAHA_SIMULATIONS = ["loading", "empty", "error"] as const;
export type PengusahaSimulation = (typeof PENGUSAHA_SIMULATIONS)[number];
export type PengusahaMockSimulation = "slow" | "empty" | "error";

type RawParam = string | string[] | undefined;
const first = (value: RawParam) => (Array.isArray(value) ? value[0] : value);

export function parsePengusahaSimulation(value?: string | string[]): PengusahaSimulation | undefined {
  const raw = first(value);
  return PENGUSAHA_SIMULATIONS.find((simulation) => simulation === raw);
}

export function toMockSimulation(simulation?: PengusahaSimulation): PengusahaMockSimulation | undefined {
  if (!simulation) return undefined;
  return simulation === "loading" ? "slow" : simulation;
}

/* ---------- Batas berkas & produk ---------- */

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const PHOTO_TYPE_LABEL = "JPG/PNG/WebP";
export const MAX_GALLERY_PHOTOS = 12;
export const PRODUCT_PAGE_SIZE = 5;
export const MAX_PRODUCT_PRICE = 100_000_000;

export const ACCEPTED_PHOTO_ATTR = ACCEPTED_PHOTO_TYPES.join(",");

/** Pesan error bila tipe/ukuran tidak valid. */
export function validatePhotoMeta(photo: Pick<BusinessPhoto, "mimeType" | "sizeBytes">): string | null {
  if (!(ACCEPTED_PHOTO_TYPES as readonly string[]).includes(photo.mimeType)) {
    return `Format foto harus ${PHOTO_TYPE_LABEL}.`;
  }
  if (!Number.isFinite(photo.sizeBytes) || photo.sizeBytes <= 0) return "Ukuran foto tidak valid.";
  if (photo.sizeBytes > MAX_PHOTO_BYTES) return "Ukuran foto maksimal 2 MB.";
  return null;
}

/** Validasi berkas dari <input type=file> / drag-drop. */
export function validatePhotoFile(file: File): string | null {
  if (!(ACCEPTED_PHOTO_TYPES as readonly string[]).includes(file.type)) {
    return `${file.name}: format tidak didukung (gunakan ${PHOTO_TYPE_LABEL}).`;
  }
  if (file.size > MAX_PHOTO_BYTES) return `${file.name}: melebihi batas 2 MB.`;
  return null;
}

/* ---------- Koersi payload Server Action ---------- */

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export function coerceBusinessPhoto(
  value: unknown
): { ok: true; photo: BusinessPhoto | null } | { ok: false; message: string } {
  if (value === null || value === undefined) return { ok: true, photo: null };
  if (typeof value !== "object") return { ok: false, message: "Data foto tidak valid." };

  const record = value as Record<string, unknown>;
  const photo: BusinessPhoto = {
    id: text(record.id, 80) || `photo-${Date.now().toString(36)}`,
    url: text(record.url, 2_000_000),
    alt: text(record.alt, 200) || "Foto usaha",
    fileName: text(record.fileName, 200) || "foto",
    sizeBytes: typeof record.sizeBytes === "number" ? Math.trunc(record.sizeBytes) : Number(record.sizeBytes),
    mimeType: text(record.mimeType, 40),
  };
  if (!photo.url) return { ok: false, message: "URL foto tidak valid." };
  const error = validatePhotoMeta(photo);
  return error ? { ok: false, message: error } : { ok: true, photo };
}

/* ---------- Profil usaha ---------- */

export function validateBusinessProfileInput(input: BusinessProfileInput): BusinessProfileErrors {
  const errors: BusinessProfileErrors = {};
  if (!input.name.trim()) errors.name = "Nama usaha wajib diisi.";
  else if (input.name.length > 80) errors.name = "Nama usaha maksimal 80 karakter.";

  if (!input.categoryId.trim()) errors.categoryId = "Kategori wajib dipilih.";
  if (!input.address.trim()) errors.address = "Alamat wajib diisi.";
  else if (input.address.length > 200) errors.address = "Alamat maksimal 200 karakter.";
  if (!input.contact.trim()) errors.contact = "Kontak wajib diisi.";
  else if (input.contact.length > 40) errors.contact = "Kontak maksimal 40 karakter.";
  if (!input.description.trim()) errors.description = "Deskripsi wajib diisi.";
  else if (input.description.length > 1_000) errors.description = "Deskripsi maksimal 1.000 karakter.";

  if (input.photo) {
    const photoError = validatePhotoMeta(input.photo);
    if (photoError) errors.photo = photoError;
  }
  return errors;
}

export function coerceBusinessProfileInput(
  value: unknown
):
  | { ok: true; input: BusinessProfileInput }
  | { ok: false; errors: BusinessProfileErrors; message: string } {
  if (!value || typeof value !== "object") {
    return { ok: false, errors: {}, message: "Data profil usaha tidak valid." };
  }
  const record = value as Record<string, unknown>;
  const photo = coerceBusinessPhoto(record.photo);
  if (!photo.ok) return { ok: false, errors: { photo: photo.message }, message: photo.message };

  return {
    ok: true,
    input: {
      name: text(record.name, 80),
      categoryId: text(record.categoryId, 64),
      address: text(record.address, 200),
      contact: text(record.contact, 40),
      description: text(record.description, 1_000),
      destinationId: typeof record.destinationId === "string" ? text(record.destinationId, 64) || null : null,
      photo: photo.photo,
    },
  };
}

/* ---------- Produk/Jasa ---------- */

export function validateBusinessProductInput(input: BusinessProductInput): BusinessProductErrors {
  const errors: BusinessProductErrors = {};
  if (!input.name.trim()) errors.name = "Nama produk wajib diisi.";
  else if (input.name.length > 80) errors.name = "Nama produk maksimal 80 karakter.";
  if (!input.description.trim()) errors.description = "Deskripsi wajib diisi.";
  else if (input.description.length > 300) errors.description = "Deskripsi maksimal 300 karakter.";
  if (!Number.isInteger(input.price) || input.price < 0) {
    errors.price = "Harga harus bilangan bulat ≥ 0.";
  } else if (input.price > MAX_PRODUCT_PRICE) {
    errors.price = "Harga maksimal Rp100.000.000.";
  }
  if (input.photo) {
    const photoError = validatePhotoMeta(input.photo);
    if (photoError) errors.photo = photoError;
  }
  return errors;
}

export function coerceBusinessProductInput(
  value: unknown
):
  | { ok: true; input: BusinessProductInput }
  | { ok: false; errors: BusinessProductErrors; message: string } {
  if (!value || typeof value !== "object") {
    return { ok: false, errors: {}, message: "Data produk tidak valid." };
  }
  const record = value as Record<string, unknown>;
  const photo = coerceBusinessPhoto(record.photo);
  if (!photo.ok) return { ok: false, errors: { photo: photo.message }, message: photo.message };

  return {
    ok: true,
    input: {
      name: text(record.name, 80),
      description: text(record.description, 300),
      price: typeof record.price === "number" ? record.price : Number(record.price),
      photo: photo.photo,
    },
  };
}

/** "15000" → "15.000" untuk input Rupiah (digit saja). */
export const sanitizePriceDigits = (value: string) =>
  value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 9);

export const digitsToPrice = (digits: string) => (digits.trim() ? Number(digits) : Number.NaN);

/* ---------- Galeri ---------- */

export function coerceBusinessGallery(
  value: unknown
): { ok: true; items: BusinessGalleryPhoto[] } | { ok: false; message: string } {
  if (!Array.isArray(value)) return { ok: false, message: "Data galeri tidak valid." };
  if (value.length > MAX_GALLERY_PHOTOS) {
    return { ok: false, message: `Maksimal ${MAX_GALLERY_PHOTOS} foto dalam galeri.` };
  }

  const ids = new Set<string>();
  const items: BusinessGalleryPhoto[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") return { ok: false, message: "Ada foto yang tidak valid." };
    const record = entry as Record<string, unknown>;
    const photo = coerceBusinessPhoto(record);
    if (!photo.ok || !photo.photo) return { ok: false, message: photo.ok ? "Foto tidak valid." : photo.message };
    const caption = text(record.caption, 80);
    if (!caption) return { ok: false, message: "Setiap foto harus memiliki keterangan." };
    if (ids.has(photo.photo.id)) return { ok: false, message: "Ada foto dengan id ganda." };
    ids.add(photo.photo.id);
    items.push({ ...photo.photo, caption });
  }
  return { ok: true, items };
}

/** Urutan/keterangan berubah → tombol simpan aktif. */
export function isGalleryDirty(current: BusinessGalleryPhoto[], saved: BusinessGalleryPhoto[]) {
  if (current.length !== saved.length) return true;
  return current.some(
    (photo, index) =>
      photo.id !== saved[index]?.id || photo.caption !== saved[index]?.caption || photo.url !== saved[index]?.url
  );
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export const moveBy = <T,>(items: T[], index: number, delta: number) => moveItem(items, index, index + delta);
