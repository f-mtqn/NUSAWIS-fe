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
  Weekday,
} from "@/types/admin";

/** Query string halaman form: /admin/destinasi/baru?ubah=<id> */
export const DESTINATION_FORM_PARAMS = { edit: "ubah", simulate: "simulate" } as const;

export const DESTINATION_STATUSES: DestinationStatus[] = ["DRAFT", "VERIFIED", "PUBLISHED"];
export const WEEKDAYS: Weekday[] = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export const LIMITS = {
  name: 120,
  description: 1000,
  address: 250,
  attributeText: 300,
  price: 100_000_000,
  capacity: 1_000_000,
} as const;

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
    lat: formatCoordinate(detail.location.lat),
    lng: formatCoordinate(detail.location.lng),
    priceMin: String(detail.price.min),
    priceMax: String(detail.price.max),
    operatingDays: WEEKDAYS.filter((d) => detail.operatingDays.includes(d)),
    open: detail.hours.open,
    close: detail.hours.close,
    capacity: String(detail.capacity),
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

/** 15000 → "15.000" (untuk tampilan input Rupiah) */
export const formatThousands = (digits: string) =>
  digits ? new Intl.NumberFormat("id-ID").format(Number(digits)) : "";

/** Nilai form + foto → payload API. Angka yang tidak valid menjadi NaN dan ditangkap validasi. */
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
    location: { lat: parseDecimal(values.lat), lng: parseDecimal(values.lng) },
    price: { min: parseInteger(values.priceMin), max: parseInteger(values.priceMax) },
    operatingDays: WEEKDAYS.filter((d) => values.operatingDays.includes(d)),
    hours: { open: values.open, close: values.close },
    capacity: parseInteger(values.capacity),
    facilityIds: values.facilityIds,
    attributes,
    photos,
    status: values.status,
  };
}

/* ---------- Validasi ---------- */

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

type ValidationOptions = Pick<
  DestinationFormOptions,
  "categories" | "districts" | "facilities" | "categoryAttributes" | "photoRules"
>;

export function validateDestinationForm(input: DestinationFormInput, options: ValidationOptions): DestinationFormErrors {
  const errors: DestinationFormErrors = {};
  const ids = (list: { id: string }[]) => new Set(list.map((i) => i.id));

  if (!input.name) errors.name = "Nama destinasi wajib diisi.";
  else if (input.name.length < 3) errors.name = "Nama destinasi minimal 3 karakter.";
  else if (input.name.length > LIMITS.name) errors.name = `Nama destinasi maksimal ${LIMITS.name} karakter.`;

  if (!input.categoryId) errors.categoryId = "Pilih kategori destinasi.";
  else if (!ids(options.categories).has(input.categoryId)) errors.categoryId = "Kategori tidak dikenal.";

  if (!input.description) errors.description = "Deskripsi wajib diisi.";
  else if (input.description.length < 20) errors.description = "Deskripsi minimal 20 karakter agar informatif.";
  else if (input.description.length > LIMITS.description)
    errors.description = `Deskripsi maksimal ${LIMITS.description} karakter.`;

  if (!input.address) errors.address = "Alamat lengkap wajib diisi.";
  else if (input.address.length < 10) errors.address = "Alamat terlalu singkat. Sertakan jalan, nomor, dan desa.";
  else if (input.address.length > LIMITS.address) errors.address = `Alamat maksimal ${LIMITS.address} karakter.`;

  if (!input.districtId) errors.districtId = "Pilih kecamatan.";
  else if (!ids(options.districts).has(input.districtId)) errors.districtId = "Kecamatan tidak dikenal.";

  const { lat, lng } = input.location;
  if (Number.isNaN(lat)) errors["location.lat"] = "Isi lintang berupa angka desimal, mis. -7.245120.";
  else if (lat < -90 || lat > 90) errors["location.lat"] = "Lintang harus di rentang −90 sampai 90.";
  if (Number.isNaN(lng)) errors["location.lng"] = "Isi bujur berupa angka desimal, mis. 110.385240.";
  else if (lng < -180 || lng > 180) errors["location.lng"] = "Bujur harus di rentang −180 sampai 180.";

  const { min, max } = input.price;
  if (Number.isNaN(min)) errors["price.min"] = "Harga minimum wajib diisi (isi 0 bila gratis).";
  else if (min < 0 || min > LIMITS.price) errors["price.min"] = "Harga minimum tidak valid.";
  if (Number.isNaN(max)) errors["price.max"] = "Harga maksimum wajib diisi (isi 0 bila gratis).";
  else if (max < 0 || max > LIMITS.price) errors["price.max"] = "Harga maksimum tidak valid.";
  else if (!Number.isNaN(min) && min > max) errors["price.min"] = "Harga minimum tidak boleh melebihi harga maksimum.";

  if (input.operatingDays.length === 0) errors.operatingDays = "Pilih minimal satu hari operasional.";
  else if (!input.operatingDays.every((d) => WEEKDAYS.includes(d))) errors.operatingDays = "Hari operasional tidak dikenal.";

  if (!TIME.test(input.hours.open)) errors["hours.open"] = "Isi jam buka.";
  if (!TIME.test(input.hours.close)) errors["hours.close"] = "Isi jam tutup.";
  else if (TIME.test(input.hours.open) && input.hours.close <= input.hours.open)
    errors["hours.close"] = "Jam tutup harus setelah jam buka.";

  if (Number.isNaN(input.capacity)) errors.capacity = "Kapasitas wajib diisi.";
  else if (input.capacity < 1 || input.capacity > LIMITS.capacity) errors.capacity = "Kapasitas minimal 1 orang.";

  const facilityIds = ids(options.facilities);
  if (!input.facilityIds.every((f) => facilityIds.has(f))) errors.facilityIds = "Ada fasilitas yang tidak dikenal.";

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
  else if (input.status === "PUBLISHED" && input.photos.length === 0)
    errors.photos = "Destinasi PUBLISHED wajib memiliki minimal satu foto.";

  if (!DESTINATION_STATUSES.includes(input.status)) errors.status = "Pilih status.";

  return errors;
}

/* ---------- Pemeriksaan bentuk payload (Server Action menerima `unknown`) ---------- */

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: unknown) => (typeof v === "number" ? v : Number.NaN);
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
  const photos: DestinationPhotoInput[] = (Array.isArray(r.photos) ? r.photos : []).slice(0, 20).map((p) => {
    const photo = isRecord(p) ? p : {};
    return {
      id: typeof photo.id === "string" ? photo.id.slice(0, 80) : undefined,
      fileName: str(photo.fileName, 200),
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
    location: { lat: num(location.lat), lng: num(location.lng) },
    price: { min: num(price.min), max: num(price.max) },
    operatingDays: strList(r.operatingDays, 7) as Weekday[],
    hours: { open: str(hours.open, 5), close: str(hours.close, 5) },
    capacity: num(r.capacity),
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
