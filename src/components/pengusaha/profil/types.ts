import type {
  BusinessPhoto,
  BusinessProfile,
  BusinessProfileErrors,
  BusinessProfileInput,
  LinkedDestination,
} from "@/types/pengusaha";

/** Nilai form Profil Usaha (dipakai klien; tidak dikirim mentah ke backend). */
export interface ProfileFormValues {
  name: string;
  categoryId: string;
  address: string;
  contact: string;
  description: string;
}

export const PROFILE_FIELD_IDS: Record<string, string> = {
  name: "profil-nama",
  categoryId: "profil-kategori",
  address: "profil-alamat",
  contact: "profil-kontak",
  description: "profil-deskripsi",
  photo: "profil-foto",
};

export function toProfileFormValues(business: BusinessProfile): ProfileFormValues {
  return {
    name: business.name,
    categoryId: business.category.id,
    address: business.address,
    contact: business.contact,
    description: business.description,
  };
}

export function toProfileInput(
  values: ProfileFormValues,
  destination: LinkedDestination | null,
  photo: BusinessPhoto | null
): BusinessProfileInput {
  return {
    name: values.name.trim(),
    categoryId: values.categoryId,
    address: values.address.trim(),
    contact: values.contact.trim(),
    description: values.description.trim(),
    destinationId: destination?.id ?? null,
    photo,
  };
}

/** Fokus ke field pertama yang tidak valid (urutan mengikuti tampilan). */
export function focusFirstProfileError(errors: BusinessProfileErrors) {
  const order: (keyof BusinessProfileErrors)[] = [
    "name",
    "categoryId",
    "address",
    "contact",
    "description",
    "photo",
  ];
  const first = order.find((key) => errors[key]);
  if (!first) return;
  const id = PROFILE_FIELD_IDS[first];
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}
