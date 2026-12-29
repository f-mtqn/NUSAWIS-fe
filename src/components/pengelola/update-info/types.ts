import type { DestinationInfo, DestinationInfoErrors, DestinationInfoInput } from "@/types/pengelola";

/** Nilai form Update Info (harga disimpan sebagai digit agar mudah diformat). */
export interface UpdateInfoValues {
  description: string;
  /** Indeks hari buka, 0 = Senin */
  operatingDays: number[];
  open: string;
  close: string;
  contact: string;
  priceMin: string;
  priceMax: string;
  facilityIds: string[];
}

export type UpdateInfoField = keyof UpdateInfoValues;

/** id DOM field, untuk memfokuskan field pertama yang tidak valid. */
export const UPDATE_INFO_FIELD_IDS: Record<string, string> = {
  description: "update-description",
  operatingDays: "update-operating-days",
  open: "update-open",
  close: "update-close",
  contact: "update-contact",
  priceMin: "update-price-min",
  priceMax: "update-price-max",
  facilities: "update-facilities",
};

export function toUpdateInfoValues(info: DestinationInfo): UpdateInfoValues {
  return {
    description: info.description,
    operatingDays: [...info.operatingDays],
    open: info.hours?.open ?? "08:00",
    close: info.hours?.close ?? "17:00",
    contact: info.contact,
    priceMin: String(info.price.min ?? ""),
    priceMax: String(info.price.max ?? ""),
    facilityIds: [...info.facilityIds],
  };
}

/** Kosong = belum diketahui (null) */
const parsePrice = (value: string) => (value.trim() ? Number(value) : null);

export function toDestinationInfoInput(info: DestinationInfo, values: UpdateInfoValues): DestinationInfoInput {
  return {
    destinationId: info.id,
    description: values.description.trim(),
    operatingDays: values.operatingDays,
    hours: { open: values.open, close: values.close },
    contact: values.contact.trim(),
    price: { min: parsePrice(values.priceMin), max: parsePrice(values.priceMax) },
    facilityIds: values.facilityIds,
  };
}

/** Fokus ke field pertama yang error (urutan mengikuti tampilan form). */
export function focusFirstError(errors: DestinationInfoErrors) {
  const order: (keyof DestinationInfoErrors)[] = [
    "description",
    "operatingDays",
    "open",
    "close",
    "contact",
    "priceMin",
    "priceMax",
    "facilities",
  ];
  const first = order.find((key) => errors[key]);
  if (!first) return;
  const id = UPDATE_INFO_FIELD_IDS[first];
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}
