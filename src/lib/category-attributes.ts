import type { CategoryAttributeField } from "@/types/admin";

const YES_NO = [
  { id: "ya", name: "Ya" },
  { id: "tidak", name: "Tidak" },
];
const yesNo = (key: string, label: string): CategoryAttributeField => ({
  key,
  label,
  type: "select",
  boolean: true,
  options: YES_NO,
});

export const CATEGORY_ATTRIBUTES: Record<string, CategoryAttributeField[]> = {
  "wisata-alam": [
    {
      key: "jalur",
      label: "Tingkat jalur",
      type: "select",
      options: [
        { id: "mudah", name: "Mudah" },
        { id: "sedang", name: "Sedang" },
        { id: "menantang", name: "Menantang" },
      ],
    },
    {
      key: "parkir_kendaraan",
      label: "Kendaraan terbesar yang bisa parkir",
      type: "select",
      options: [
        { id: "motor", name: "Motor" },
        { id: "mobil", name: "Mobil" },
        { id: "bus", name: "Bus" },
      ],
    },
  ],
  "wisata-budaya": [
    { key: "durasi_menit", label: "Durasi kunjungan", type: "number", unit: "menit", min: 1 },
    yesNo("pertunjukan", "Ada pertunjukan"),
  ],
  "wisata-buatan": [yesNo("indoor", "Di dalam ruangan"), { key: "usia_minimum", label: "Usia minimum", type: "number", unit: "tahun", min: 0 }],
  kuliner: [yesNo("halal", "Halal"), { key: "menu_andalan", label: "Menu andalan", type: "text", maxLength: 100 }],
  penginapan: [
    { key: "jumlah_kamar", label: "Jumlah kamar", type: "number", unit: "kamar", min: 1 },
    { key: "checkin", label: "Jam check-in", type: "text", placeholder: "14:00", maxLength: 5 },
    { key: "checkout", label: "Jam check-out", type: "text", placeholder: "12:00", maxLength: 5 },
  ],
  "oleh-oleh": [yesNo("produk_lokal", "Menjual produk lokal"), yesNo("terima_pesanan", "Menerima pesanan")],
};

function attributeText(value: unknown): string {
  if (typeof value === "boolean") return value ? "Ya" : "Tidak";
  if (Array.isArray(value)) return value.map(attributeText).join(", ");
  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => `${attributeLabel(key)}: ${attributeText(item)}`)
      .join(", ");
  }
  return String(value);
}

function attributeLabel(key: string) {
  const text = key.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatCategoryAttributes(categorySlug: string, attributes?: Record<string, unknown> | null) {
  const fields = CATEGORY_ATTRIBUTES[categorySlug] ?? [];
  const known = Object.values(CATEGORY_ATTRIBUTES).flat();
  return Object.entries(attributes ?? {})
    .filter(([, value]) => value !== null && value !== undefined && value !== "")
    .map(([key, value]) => {
      const field = fields.find((f) => f.key === key) ?? known.find((f) => f.key === key);
      const option = field?.type === "select" ? field.options?.find((o) => o.id === value)?.name : undefined;
      const unit = field?.type === "number" && field.unit ? ` ${field.unit}` : "";
      return { label: field?.label ?? attributeLabel(key), value: option ?? `${attributeText(value)}${unit}` };
    });
}

export function toAttributeInputs(attributes?: Record<string, unknown> | null): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(attributes ?? {})) {
    if (typeof value === "boolean") result[key] = value ? "ya" : "tidak";
    else if (typeof value === "string" || typeof value === "number") result[key] = value;
  }
  return result;
}

export function toAttributeValues(fields: CategoryAttributeField[], inputs: Record<string, string | number>) {
  const result: Record<string, string | number | boolean> = {};
  for (const field of fields) {
    const raw = String(inputs[field.key] ?? "").trim();
    if (!raw) continue;
    if (field.type === "number") result[field.key] = Number(raw);
    else if (field.type === "select" && field.boolean) result[field.key] = raw === "ya";
    else result[field.key] = raw;
  }
  return result;
}
