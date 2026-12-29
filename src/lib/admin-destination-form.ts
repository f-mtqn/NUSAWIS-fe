/**
 * Logika murni Form Destinasi (tanpa React): nilai form <-> payload, validasi,
 * dan proyeksi koordinat. Dipakai bersama oleh komponen klien dan Server Action,
 * sehingga aturan validasi hanya ditulis di satu tempat.
 */
import type {
  DestinationDetail,
  DestinationFormErrors,
  DestinationFormInput,
  DestinationFormOptions,
  DestinationPhotoInput,
  DestinationStatus,
  GeoBounds,
  GeoPoint,
  PhotoRules,
  Weekday,
} from "@/types/admin";

/** Query string halaman form: /admin/destinasi/baru?ubah=<id> */
export const DESTINATION_FORM_PARAMS = { edit: "ubah" } as const;

export const DESTINATION_STATUSES: DestinationStatus[] = ["DRAFT", "VERIFIED", "PUBLISHED"];
export const WEEKDAYS: Weekday[] = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
export const WEEKDAY_OPTIONS: DestinationFormOptions["weekdays"] = [
  { id: "MON", name: "Senin", short: "Sen" },
  { id: "TUE", name: "Selasa", short: "Sel" },
  { id: "WED", name: "Rabu", short: "Rab" },
  { id: "THU", name: "Kamis", short: "Kam" },
  { id: "FRI", name: "Jumat", short: "Jum" },
  { id: "SAT", name: "Sabtu", short: "Sab" },
  { id: "SUN", name: "Minggu", short: "Min" },
];

/** Sama dengan batas backend (DestinationCreate / DestinationUpdate). */
export const LIMITS = {
  nameMin: 2,
  name: 150,
  description: 5000,
  addressMin: 3,
  address: 500,
  attributeText: 300,
  price: 2_147_483_647,
  capacity: 1_000_000,
  facilities: 30,
} as const;

/** Batas unggah foto backend (POST /destinations/{id}/photos). */
export const DESTINATION_PHOTO_RULES: PhotoRules = {
  maxFiles: 20,
  maxBytes: 2 * 1024 * 1024,
  acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
};

/** Kotak wilayah untuk peta skematis: mencakup seluruh titik destinasi yang ada, dengan sedikit jarak tepi. */
export const REGION_BOUNDS: GeoBounds = { north: -6.72, south: -7.27, west: 107.3, east: 107.82 };

/* ---------- Nilai form (string, sesuai isi input) ---------- */

export interface DestinationFormValues {
  name: string;
  categoryId: string;
  description: string;
  address: string;
  districtId: string;
  lat: string;
  lng: string;
  /** Hanya digit, tanpa pemisah ribuan */
  priceMin: string;
  priceMax: string;
  operatingDays: Weekday[];
  open: string;
  close: string;
  capacity: string;
  facilityIds: string[];
  attributes: Record<string, string>;
  status: DestinationStatus;
}

export const emptyDestinationFormValues: DestinationFormValues = {
  name: "",
  categoryId: "",
  description: "",
  address: "",
  districtId: "",
  lat: "",
  lng: "",
  priceMin: "",
  priceMax: "",
  operatingDays: [],
  open: "08:00",
  close: "17:00",
  capacity: "",
  facilityIds: [],
  attributes: {},
  status: "DRAFT",
};

export function toFormValues(detail: DestinationDetail): DestinationFormValues {
  return {
    name: detail.name,
    categoryId: detail.category.id,
    description: detail.description,
    address: detail.address,
    districtId: detail.district.id,
    lat: detail.location ? formatCoordinate(detail.location.lat) : "",
    lng: detail.location ? formatCoordinate(detail.location.lng) : "",
    priceMin: String(detail.price.min ?? ""),
    priceMax: String(detail.price.max ?? ""),
    operatingDays: WEEKDAYS.filter((d) => detail.operatingDays.includes(d)),
    open: detail.hours?.open ?? emptyDestinationFormValues.open,
    close: detail.hours?.close ?? emptyDestinationFormValues.close,
    capacity: String(detail.capacity ?? ""),
    facilityIds: [...detail.facilityIds],
    attributes: Object.fromEntries(Object.entries(detail.attributes).map(([k, v]) => [k, String(v)])),
    status: detail.status,
  };
}

/* ---------- Parsing ---------- */

/** Terima "−7,24" / "-7.24" → -7.24; kosong/tidak valid → NaN */
export function parseDecimal(value: string): number {
  const text = value.trim().replace(/[−–]/g, "-").replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(text)) return Number.NaN;
  return Number(text);
}

/** Hanya digit → bilangan bulat; kosong → NaN */
export function parseInteger(value: string): number {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : Number.NaN;
}

export const formatCoordinate = (n: number) => n.toFixed(6);

/** 15000 → "15.000" (untuk tampilan input Rupiah). Sumber tunggal ada di utils/format. */
export { formatThousands } from "@/utils/format";

const orBlank = (value: string, parse: (value: string) => number) => (value.trim() ? parse(value) : null);

/** Nilai form + foto → input tersimpan. Isian kosong → null; angka tidak valid → NaN dan ditangkap validasi. */
export function toFormInput(values: DestinationFormValues, photos: DestinationPhotoInput[]): DestinationFormInput {
  const attributes: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(values.attributes)) {
    if (value.trim() !== "") attributes[key] = value.trim();
  }
  return {
    name: values.name.trim(),
    categoryId: values.categoryId,
    description: values.description.trim(),
    address: values.address.trim(),
    districtId: values.districtId,
    location: { lat: orBlank(values.lat, parseDecimal), lng: orBlank(values.lng, parseDecimal) },
    price: { min: orBlank(values.priceMin, parseInteger), max: orBlank(values.priceMax, parseInteger) },
    operatingDays: WEEKDAYS.filter((d) => values.operatingDays.includes(d)),
    hours: { open: values.open, close: values.close },
    capacity: orBlank(values.capacity, parseInteger),
    facilityIds: values.facilityIds,
    attributes,
    photos,
    status: values.status,
  };
}

/* ---------- Validasi ---------- */

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Backend menolak < dan > pada nama & alamat */
const FORBIDDEN = /[<>]/;

type ValidationOptions = Pick<
  DestinationFormOptions,
  "categories" | "districts" | "facilities" | "categoryAttributes" | "photoRules"
>;

/** Wajib menurut backend: nama, kategori, alamat, kecamatan. Sisanya boleh kosong dan dilengkapi nanti. */
export function validateDestinationForm(input: DestinationFormInput, options: ValidationOptions): DestinationFormErrors {
  const errors: DestinationFormErrors = {};
  const ids = (list: { id: string }[]) => new Set(list.map((i) => i.id));

  if (!input.name) errors.name = "Nama destinasi wajib diisi.";
  else if (input.name.length < LIMITS.nameMin) errors.name = `Nama destinasi minimal ${LIMITS.nameMin} karakter.`;
  else if (input.name.length > LIMITS.name) errors.name = `Nama destinasi maksimal ${LIMITS.name} karakter.`;
  else if (FORBIDDEN.test(input.name)) errors.name = "Nama tidak boleh memuat tanda < atau >.";

  if (!input.categoryId) errors.categoryId = "Pilih kategori destinasi.";
  else if (!ids(options.categories).has(input.categoryId)) errors.categoryId = "Kategori tidak dikenal.";

  if (input.description.length > LIMITS.description)
    errors.description = `Deskripsi maksimal ${LIMITS.description} karakter.`;

  if (!input.address) errors.address = "Alamat lengkap wajib diisi.";
  else if (input.address.length < LIMITS.addressMin) errors.address = "Alamat terlalu singkat. Sertakan jalan, nomor, dan desa.";
  else if (input.address.length > LIMITS.address) errors.address = `Alamat maksimal ${LIMITS.address} karakter.`;
  else if (FORBIDDEN.test(input.address)) errors.address = "Alamat tidak boleh memuat tanda < atau >.";

  if (!input.districtId) errors.districtId = "Pilih kecamatan.";
  else if (!ids(options.districts).has(input.districtId)) errors.districtId = "Kecamatan tidak dikenal.";

  const { lat, lng } = input.location;
  if (Number.isNaN(lat) || (lat === null && lng !== null))
    errors["location.lat"] = "Isi lintang berupa angka desimal, mis. -7.012345.";
  else if (lat !== null && (lat < -90 || lat > 90)) errors["location.lat"] = "Lintang harus di rentang −90 sampai 90.";
  if (Number.isNaN(lng) || (lng === null && lat !== null))
    errors["location.lng"] = "Isi bujur berupa angka desimal, mis. 107.601234.";
  else if (lng !== null && (lng < -180 || lng > 180)) errors["location.lng"] = "Bujur harus di rentang −180 sampai 180.";

  const { min, max } = input.price;
  const validPrice = (n: number | null) => n === null || (Number.isInteger(n) && n >= 0 && n <= LIMITS.price);
  if (!validPrice(min)) errors["price.min"] = "Harga minimum tidak valid.";
  if (!validPrice(max)) errors["price.max"] = "Harga maksimum tidak valid.";
  else if (min !== null && max !== null && min > max) errors["price.min"] = "Harga minimum tidak boleh melebihi harga maksimum.";

  if (!input.operatingDays.every((d) => WEEKDAYS.includes(d))) errors.operatingDays = "Hari operasional tidak dikenal.";

  // Tanpa hari operasional, jam buka dianggap belum diketahui dan tidak dikirim
  if (input.operatingDays.length > 0) {
    if (!TIME.test(input.hours.open)) errors["hours.open"] = "Isi jam buka.";
    if (!TIME.test(input.hours.close)) errors["hours.close"] = "Isi jam tutup.";
    else if (TIME.test(input.hours.open) && input.hours.close <= input.hours.open)
      errors["hours.close"] = "Jam tutup harus setelah jam buka.";
  }

  const { capacity } = input;
  if (capacity !== null && (!Number.isInteger(capacity) || capacity < 1 || capacity > LIMITS.capacity))
    errors.capacity = `Kapasitas 1–${LIMITS.capacity.toLocaleString("id-ID")} orang.`;

  const facilityIds = ids(options.facilities);
  if (!input.facilityIds.every((f) => facilityIds.has(f))) errors.facilityIds = "Ada fasilitas yang tidak dikenal.";
  else if (input.facilityIds.length > LIMITS.facilities) errors.facilityIds = `Maksimal ${LIMITS.facilities} fasilitas.`;

  for (const field of options.categoryAttributes[input.categoryId] ?? []) {
    const key = `attributes.${field.key}`;
    const raw = input.attributes[field.key];
    const value = raw === undefined ? "" : String(raw).trim();
    if (!value) {
      if (field.required) errors[key] = `${field.label} wajib diisi.`;
      continue;
    }
    if (field.type === "select" && !field.options.some((o) => o.id === value)) errors[key] = `Pilih ${field.label.toLowerCase()}.`;
    if (field.type === "number") {
      const n = Number(value);
      if (!Number.isInteger(n)) errors[key] = `${field.label} harus berupa bilangan bulat.`;
      else if (field.min !== undefined && n < field.min) errors[key] = `${field.label} minimal ${field.min}.`;
    }
    if ((field.type === "text" || field.type === "textarea") && value.length > (field.maxLength ?? LIMITS.attributeText))
      errors[key] = `${field.label} maksimal ${field.maxLength ?? LIMITS.attributeText} karakter.`;
  }

  const rules = options.photoRules;
  if (input.photos.length > rules.maxFiles) errors.photos = `Maksimal ${rules.maxFiles} foto.`;
  else if (input.photos.some((p) => !p.id && (p.sizeBytes > rules.maxBytes || !rules.acceptedTypes.includes(p.mimeType))))
    errors.photos = "Ada foto yang tidak memenuhi syarat ukuran atau format.";
  else if (input.photos.length > 0 && input.photos.filter((p) => p.isCover).length !== 1)
    errors.photos = "Pilih satu foto sampul.";

  if (!DESTINATION_STATUSES.includes(input.status)) errors.status = "Pilih status.";

  return errors;
}

/* ---------- Pemeriksaan bentuk payload (Server Action menerima `unknown`) ---------- */

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: unknown) => (typeof v === "number" ? v : Number.NaN);
const numOrNull = (v: unknown) => (v === null || v === undefined ? null : num(v));
const strList = (v: unknown, max = 50) =>
  Array.isArray(v) ? v.filter((i): i is string => typeof i === "string").slice(0, max) : [];

/** Ubah input tak tepercaya menjadi DestinationFormInput (nilai aneh → kosong/NaN, lalu divalidasi). */
export function coerceDestinationFormInput(raw: unknown): DestinationFormInput {
  const r = isRecord(raw) ? raw : {};
  const location = isRecord(r.location) ? r.location : {};
  const price = isRecord(r.price) ? r.price : {};
  const hours = isRecord(r.hours) ? r.hours : {};
  const attributes: Record<string, string | number> = {};
  if (isRecord(r.attributes)) {
    for (const [k, v] of Object.entries(r.attributes).slice(0, 30)) {
      if (typeof v === "string") attributes[k.slice(0, 60)] = v.slice(0, LIMITS.attributeText + 1);
      else if (typeof v === "number" && Number.isFinite(v)) attributes[k.slice(0, 60)] = v;
    }
  }
  const photos: DestinationPhotoInput[] = (Array.isArray(r.photos) ? r.photos : [])
    .slice(0, DESTINATION_PHOTO_RULES.maxFiles + 1)
    .map((p) => {
    const photo = isRecord(p) ? p : {};
    return {
      id: typeof photo.id === "string" ? photo.id.slice(0, 80) : undefined,
      sizeBytes: num(photo.sizeBytes),
      mimeType: str(photo.mimeType, 50),
      isCover: photo.isCover === true,
    };
  });

  return {
    name: str(r.name).trim(),
    categoryId: str(r.categoryId, 64),
    description: str(r.description, LIMITS.description + 1).trim(),
    address: str(r.address, LIMITS.address + 1).trim(),
    districtId: str(r.districtId, 64),
    location: { lat: numOrNull(location.lat), lng: numOrNull(location.lng) },
    price: { min: numOrNull(price.min), max: numOrNull(price.max) },
    operatingDays: strList(r.operatingDays, 7) as Weekday[],
    hours: { open: str(hours.open, 5), close: str(hours.close, 5) },
    capacity: numOrNull(r.capacity),
    facilityIds: strList(r.facilityIds),
    attributes,
    photos,
    status: str(r.status, 20) as DestinationStatus,
  };
}

/* ---------- Peta ---------- */

/** Titik → posisi relatif (0..1) di dalam batas wilayah. */
export function projectPoint(point: GeoPoint, bounds: GeoBounds) {
  return {
    x: (point.lng - bounds.west) / (bounds.east - bounds.west),
    y: (bounds.north - point.lat) / (bounds.north - bounds.south),
  };
}

/** Posisi relatif (0..1) → titik, dibulatkan 6 desimal. */
export function unprojectPoint(x: number, y: number, bounds: GeoBounds): GeoPoint {
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  return {
    lat: +(bounds.north - clamp(y) * (bounds.north - bounds.south)).toFixed(6),
    lng: +(bounds.west + clamp(x) * (bounds.east - bounds.west)).toFixed(6),
  };
}

export const isInsideBounds = (p: GeoPoint, b: GeoBounds) =>
  p.lat <= b.north && p.lat >= b.south && p.lng >= b.west && p.lng <= b.east;

export const openStreetMapUrl = (p: GeoPoint) =>
  `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=16/${p.lat}/${p.lng}`;

/** Urutan field = urutan tampil; dipakai untuk fokus ke error pertama & ringkasan. */
export const FIELD_ORDER = [
  "name", "categoryId", "description",
  "address", "districtId", "location.lat", "location.lng",
  "price.min", "price.max", "operatingDays", "hours.open", "hours.close", "capacity", "facilityIds",
  "attributes.", "photos", "status",
] as const;

export function sortErrorKeys(errors: DestinationFormErrors) {
  const rank = (key: string) => {
    const i = FIELD_ORDER.findIndex((f) => (f.endsWith(".") ? key.startsWith(f) : key === f));
    return i === -1 ? FIELD_ORDER.length : i;
  };
  return Object.keys(errors).filter((k) => errors[k]).sort((a, b) => rank(a) - rank(b));
}

/** id elemen input untuk sebuah kunci error, mis. "price.min" → "df-price-min" */
export const fieldDomId = (key: string) => `df-${key.replace(/[^a-zA-Z0-9-]/g, "-")}`;
