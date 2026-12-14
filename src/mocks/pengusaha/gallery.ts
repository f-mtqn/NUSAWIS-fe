/**
 * Data contoh galeri Warung Rasa Desa. Empat foto pertama mengikuti desain;
 * urutan 1 adalah foto utama. Perubahan urutan/hapus/unggah baru disimpan
 * sekaligus lewat "Simpan urutan" (mode mock).
 */
import { toWibIso } from "@/mocks/admin/destinations";
import type { BusinessGalleryData, BusinessGalleryPhoto } from "@/types/pengusaha";
import { MOCK_BUSINESS_UPDATED_AT, MOCK_PENGUSAHA_CLOCK, PHOTO_IDS, unsplash } from "./constants";

const SEED: BusinessGalleryPhoto[] = [
  {
    id: "gal-001",
    url: unsplash(PHOTO_IDS.warung),
    alt: "Tampak depan Warung Rasa Desa",
    caption: "Tampak depan",
    fileName: "tampak-depan.jpg",
    sizeBytes: 1_200_000,
    mimeType: "image/jpeg",
  },
  {
    id: "gal-002",
    url: unsplash(PHOTO_IDS.dishes),
    alt: "Ruang makan Warung Rasa Desa",
    caption: "Ruang makan",
    fileName: "ruang-makan.jpg",
    sizeBytes: 1_100_000,
    mimeType: "image/jpeg",
  },
  {
    id: "gal-003",
    url: unsplash(PHOTO_IDS.nasiGoreng),
    alt: "Menu unggulan Warung Rasa Desa",
    caption: "Menu unggulan",
    fileName: "menu-unggulan.jpg",
    sizeBytes: 980_000,
    mimeType: "image/jpeg",
  },
  {
    id: "gal-004",
    url: unsplash(PHOTO_IDS.friedChicken),
    alt: "Area layanan Warung Rasa Desa",
    caption: "Area layanan",
    fileName: "area-layanan.jpg",
    sizeBytes: 1_050_000,
    mimeType: "image/jpeg",
  },
];

interface GalleryStore {
  items: BusinessGalleryPhoto[];
  updatedAt: string;
  clock: string;
}

const globalStore = globalThis as typeof globalThis & {
  __nusawisMockPengusahaGallery?: GalleryStore;
};

function getStore(): GalleryStore {
  globalStore.__nusawisMockPengusahaGallery ??= {
    items: SEED,
    updatedAt: MOCK_BUSINESS_UPDATED_AT,
    clock: MOCK_PENGUSAHA_CLOCK,
  };
  return globalStore.__nusawisMockPengusahaGallery;
}

export function getMockGallery(): BusinessGalleryData {
  const store = getStore();
  return { items: store.items.map((item) => ({ ...item })), updatedAt: store.updatedAt };
}

/** Ganti seluruh galeri (urutan + tambah/hapus) setelah validasi action. */
export function saveMockGallery(items: BusinessGalleryPhoto[]): BusinessGalleryData {
  const store = getStore();
  store.items = items.map((item) => ({ ...item }));
  store.updatedAt = toWibIso(Date.parse(store.clock) + 60_000);
  store.clock = store.updatedAt;
  return getMockGallery();
}
