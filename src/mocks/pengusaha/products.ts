/**
 * Data contoh Produk/Jasa Warung Rasa Desa. Tiga produk pertama mengikuti
 * desain; produk baru mendapat foto kuliner deterministik bila tidak memilih
 * berkas. Store disimpan di globalThis agar bertahan saat hot reload.
 */
import { toWibIso } from "@/mocks/admin/destinations";
import type { BusinessPhoto, BusinessProduct, BusinessProductsData } from "@/types/pengusaha";
import { MOCK_BUSINESS_UPDATED_AT, MOCK_PENGUSAHA_CLOCK, PHOTO_IDS, unsplash } from "./constants";

function photo(id: string, photoId: string, fileName: string, sizeBytes = 1_050_000): BusinessPhoto {
  return {
    id,
    url: unsplash(photoId),
    alt: fileName.replace(/-/g, " ").replace(/\.\w+$/, ""),
    fileName,
    sizeBytes,
    mimeType: "image/webp",
  };
}

const SEED: BusinessProduct[] = [
  {
    id: "prd-001",
    name: "Nasi lauk desa",
    description: "Nasi, ayam bumbu desa, sayur dan sambal.",
    price: 25_000,
    photo: photo("prd-001-foto", PHOTO_IDS.nasiGoreng, "nasi-lauk-desa.webp"),
  },
  {
    id: "prd-002",
    name: "Paket makan keluarga",
    description: "Paket empat orang dengan lauk dan minuman.",
    price: 100_000,
    photo: photo("prd-002-foto", PHOTO_IDS.dishes, "paket-makan-keluarga.webp"),
  },
  {
    id: "prd-003",
    name: "Wedang rempah",
    description: "Minuman jahe dan rempah hangat.",
    price: 10_000,
    photo: photo("prd-003-foto", PHOTO_IDS.coffee, "wedang-rempah.webp"),
  },
];

const DEFAULT_PHOTOS = [
  { photoId: PHOTO_IDS.nasiGoreng, fileName: "menu-baru.webp" },
  { photoId: PHOTO_IDS.dishes, fileName: "hidangan-baru.webp" },
  { photoId: PHOTO_IDS.coffee, fileName: "minuman-baru.webp" },
  { photoId: PHOTO_IDS.satay, fileName: "lauk-baru.webp" },
];

interface ProductStore {
  items: BusinessProduct[];
  updatedAt: string;
  clock: string;
}

const globalStore = globalThis as typeof globalThis & {
  __nusawisMockPengusahaProducts?: ProductStore;
};

function getStore(): ProductStore {
  globalStore.__nusawisMockPengusahaProducts ??= {
    items: SEED,
    updatedAt: MOCK_BUSINESS_UPDATED_AT,
    clock: MOCK_PENGUSAHA_CLOCK,
  };
  return globalStore.__nusawisMockPengusahaProducts;
}

const clone = (item: BusinessProduct): BusinessProduct => ({ ...item, photo: item.photo ? { ...item.photo } : null });

export function getMockProducts(): BusinessProductsData {
  const store = getStore();
  return { items: store.items.map(clone), updatedAt: store.updatedAt };
}

function nextUpdatedAt(store: ProductStore) {
  store.updatedAt = toWibIso(Date.parse(store.clock) + 60_000);
  store.clock = store.updatedAt;
  return store.updatedAt;
}

export interface SaveProductPatch {
  name: string;
  description: string;
  price: number;
  photo: BusinessPhoto | null;
}

export function addMockProduct(patch: SaveProductPatch): BusinessProductsData {
  const store = getStore();
  const nextNumber =
    Math.max(0, ...store.items.map((item) => Number.parseInt(item.id.replace(/\D/g, ""), 10) || 0)) + 1;
  const id = `prd-${String(nextNumber).padStart(3, "0")}`;
  const fallback = DEFAULT_PHOTOS[(nextNumber - 1) % DEFAULT_PHOTOS.length];
  const photo =
    patch.photo ?? {
      id: `${id}-foto`,
      url: unsplash(fallback.photoId),
      alt: patch.name,
      fileName: fallback.fileName,
      sizeBytes: 1_050_000,
      mimeType: "image/webp",
    };

  store.items = [
    ...store.items,
    { id, name: patch.name, description: patch.description, price: patch.price, photo },
  ];
  nextUpdatedAt(store);
  return getMockProducts();
}

export function updateMockProduct(id: string, patch: SaveProductPatch): BusinessProductsData {
  const store = getStore();
  if (!store.items.some((item) => item.id === id)) {
    throw new Error("NOT_FOUND: Produk tidak ditemukan atau sudah dihapus.");
  }
  store.items = store.items.map((item) =>
    item.id === id
      ? { ...item, name: patch.name, description: patch.description, price: patch.price, photo: patch.photo }
      : item
  );
  nextUpdatedAt(store);
  return getMockProducts();
}

export function deleteMockProduct(id: string): BusinessProductsData {
  const store = getStore();
  if (!store.items.some((item) => item.id === id)) {
    throw new Error("NOT_FOUND: Produk tidak ditemukan atau sudah dihapus.");
  }
  store.items = store.items.filter((item) => item.id !== id);
  nextUpdatedAt(store);
  return getMockProducts();
}
