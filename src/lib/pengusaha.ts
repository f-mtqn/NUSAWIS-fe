/**
 * Logika murni Dashboard Usaha: batas input dan validasi form/berkas, sama dengan backend.
 * Tanpa React / sumber data: dipakai klien & Server Action.
 */
import { PHONE_MAX_LENGTH, isPhone } from "@/lib/phone";
import type {
  BusinessProductErrors,
  BusinessProductInput,
  BusinessProfileErrors,
  BusinessProfileInput,
} from "@/types/pengusaha";
import { formatNumber, formatRupiah } from "@/utils/format";

/* ---------- Batas backend ---------- */

export const BUSINESS_LIMITS = {
  nameMin: 3,
  name: 150,
  address: 500,
  contact: PHONE_MAX_LENGTH,
  description: 2000,
} as const;

export const PRODUCT_LIMITS = {
  nameMin: 2,
  name: 150,
  description: 2000,
  /** Kolom harga backend berupa integer 32-bit */
  price: 2_147_483_647,
  count: 100,
} as const;

export const MAX_GALLERY_PHOTOS = 10;
export const MAX_CAPTION_LENGTH = 150;
export const PRODUCT_PAGE_SIZE = 5;

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const ACCEPTED_PHOTO_TYPES: readonly string[] = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_TYPE_LABEL = "JPG/PNG/WebP";
export const ACCEPTED_PHOTO_ATTR = ACCEPTED_PHOTO_TYPES.join(",");

/** Validasi berkas dari <input type=file> / drag-drop. */
export function validatePhotoFile(file: File): string | null {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
    return `${file.name}: format tidak didukung (gunakan ${PHOTO_TYPE_LABEL}).`;
  }
  if (file.size > MAX_PHOTO_BYTES) return `${file.name}: melebihi batas 2 MB.`;
  return null;
}

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max + 1) : "");
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const tooLong = (label: string, value: string, max: number) =>
  value.length > max ? `${label} maksimal ${formatNumber(max)} karakter.` : undefined;

function nameProblem(label: string, value: string, min: number, max: number) {
  if (!value) return `${label} wajib diisi.`;
  if (value.length < min) return `${label} minimal ${min} karakter.`;
  if (/[<>]/.test(value)) return `${label} tidak boleh memuat tanda < atau >.`;
  return tooLong(label, value, max);
}

/** Buang field tanpa pesan supaya `Object.keys` = jumlah error. */
const compact = <T extends object>(errors: T) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message)) as T;

/* ---------- Profil usaha (dashboard & form pengajuan) ---------- */

export function validateBusinessProfileInput(input: BusinessProfileInput): BusinessProfileErrors {
  return compact<BusinessProfileErrors>({
    name: nameProblem("Nama usaha", input.name.trim(), BUSINESS_LIMITS.nameMin, BUSINESS_LIMITS.name),
    categoryId: /^\d+$/.test(input.categoryId) ? undefined : "Kategori wajib dipilih.",
    address: tooLong("Alamat", input.address, BUSINESS_LIMITS.address),
    contact:
      input.contact.trim() && !isPhone(input.contact)
        ? "Kontak harus nomor telepon (angka, boleh diawali +, spasi, atau -)."
        : undefined,
    description: tooLong("Deskripsi", input.description, BUSINESS_LIMITS.description),
  });
}

export function coerceBusinessProfileInput(value: unknown): BusinessProfileInput {
  const r = isRecord(value) ? value : {};
  return {
    name: text(r.name, BUSINESS_LIMITS.name),
    categoryId: text(r.categoryId, 10),
    address: text(r.address, BUSINESS_LIMITS.address),
    contact: text(r.contact, BUSINESS_LIMITS.contact),
    description: text(r.description, BUSINESS_LIMITS.description),
  };
}

/* ---------- Produk/Jasa ---------- */

export function validateBusinessProductInput(input: BusinessProductInput): BusinessProductErrors {
  const { price } = input;
  return compact<BusinessProductErrors>({
    name: nameProblem("Nama produk", input.name.trim(), PRODUCT_LIMITS.nameMin, PRODUCT_LIMITS.name),
    description: tooLong("Deskripsi", input.description, PRODUCT_LIMITS.description),
    price:
      price === null
        ? undefined
        : !Number.isInteger(price) || price < 0
          ? "Harga harus bilangan bulat minimal 0."
          : price > PRODUCT_LIMITS.price
            ? `Harga maksimal ${formatRupiah(PRODUCT_LIMITS.price)}.`
            : undefined,
  });
}

export function coerceBusinessProductInput(value: unknown): BusinessProductInput {
  const r = isRecord(value) ? value : {};
  return {
    name: text(r.name, PRODUCT_LIMITS.name),
    description: text(r.description, PRODUCT_LIMITS.description),
    price: r.price === null || r.price === undefined ? null : typeof r.price === "number" ? r.price : Number.NaN,
  };
}

/** "15000" → "15.000" untuk input Rupiah (digit saja). */
export const sanitizePriceDigits = (value: string) =>
  value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 10);

/** Kosong = harga tidak dicantumkan */
export const digitsToPrice = (digits: string) => (digits.trim() ? Number(digits) : null);
