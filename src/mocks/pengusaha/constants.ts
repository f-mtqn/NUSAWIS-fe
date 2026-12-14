/** Konstanta data contoh Dashboard Usaha. HANYA dipakai mock pengusaha. */

export const MOCK_PENGUSAHA_ACCOUNT_ID = "akn-0001";
export const MOCK_BUSINESS_ID = "usa-087";
export const MOCK_BUSINESS_SLUG = "warung-rasa-desa";
export const MOCK_LINKED_DESTINATION_ID = "dst-001";

/** "Sekarang" versi data contoh untuk cap waktu simpan. */
export const MOCK_PENGUSAHA_CLOCK = "2026-10-26T10:30:00+07:00";
/** Cap waktu awal profil & galeri (sesuai desain). */
export const MOCK_BUSINESS_UPDATED_AT = "2026-10-25T15:00:00+07:00";

/** Foto Unsplash yang sudah dipakai situs publik (curated, punya fallback offline). */
export const PHOTO_IDS = {
  warung: "1559339352-11d035aa65de",
  nasiGoreng: "1512058564366-18510be2db19",
  dishes: "1504674900247-0877df9cc836",
  coffee: "1509042239860-f550ce710b93",
  friedChicken: "1569058242253-92a9c755a0ec",
  satay: "1555939594-58d7cb561ad1",
} as const;

export const unsplash = (photoId: string) =>
  `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1200&q=80`;
