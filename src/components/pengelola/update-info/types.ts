import type { DestinationInfo, DestinationInfoErrors } from "@/types/pengelola";

/** Nilai form Update Info (harga disimpan sebagai digit agar mudah diformat). */
export interface UpdateInfoValues {
  description: string;
  operatingDays: string;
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
};

export function toUpdateInfoValues(info: DestinationInfo): UpdateInfoValues {
  return {
    description: info.description,
    operatingDays: info.operatingDays,
    open: info.hours.open,
    close: info.hours.close,
    contact: info.contact,
    priceMin: info.price.min ? String(info.price.min) : "",
    priceMax: info.price.max ? String(info.price.max) : "",
    facilityIds: [...info.facilityIds],
  };
}

const parseIntOrNaN = (value: string) => {
  const digits = value.trim();
  return digits ? Number.parseInt(digits, 10) : Number.NaN;
};

export function toDestinationInfoInput(info: DestinationInfo, values: UpdateInfoValues) {
  return {
    destinationId: info.id,
    description: values.description.trim(),
    operatingDays: values.operatingDays.trim(),
    hours: { open: values.open, close: values.close },
    contact: values.contact.trim(),
    price: { min: parseIntOrNaN(values.priceMin), max: parseIntOrNaN(values.priceMax) },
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
  ];
  const first = order.find((key) => errors[key]);
  if (!first) return;
  const id = UPDATE_INFO_FIELD_IDS[first];
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}
