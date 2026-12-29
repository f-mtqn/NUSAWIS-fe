import type { BusinessProfile, BusinessProfileErrors, BusinessProfileInput } from "@/types/pengusaha";

/** Urutan mengikuti tampilan form. */
const FIELD_IDS: [keyof BusinessProfileInput, string][] = [
  ["name", "profil-nama"],
  ["categoryId", "profil-kategori"],
  ["address", "profil-alamat"],
  ["contact", "profil-kontak"],
  ["description", "profil-deskripsi"],
];

export const toProfileFormValues = (business: BusinessProfile): BusinessProfileInput => ({
  name: business.name,
  categoryId: business.category.id,
  address: business.address,
  contact: business.contact,
  description: business.description,
});

export const trimProfileInput = (values: BusinessProfileInput): BusinessProfileInput => ({
  name: values.name.trim(),
  categoryId: values.categoryId,
  address: values.address.trim(),
  contact: values.contact.trim(),
  description: values.description.trim(),
});

/** Fokus ke field pertama yang tidak valid. */
export function focusFirstProfileError(errors: BusinessProfileErrors) {
  const id = FIELD_IDS.find(([key]) => errors[key])?.[1];
  if (id) requestAnimationFrame(() => document.getElementById(id)?.focus());
}
