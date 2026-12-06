/**
 * Data contoh (fiktif) untuk Admin › Kelola Destinasi.
 * HANYA diimpor oleh service layer (src/services/admin). Komponen UI tidak boleh
 * mengimpor file ini secara langsung.
 *
 * Data dibangkitkan secara deterministik (seed tetap) supaya SSR & klien
 * konsisten dan jumlahnya cocok dengan Ringkasan: 120 destinasi =
 * 18 DRAFT + 22 VERIFIED + 80 PUBLISHED, dengan sebaran kategori
 * 48/30/18/10/6/8 sesuai Kelola Kategori & Data Dasar.
 */
import type {
  AdminProfile,
  DestinationListItem,
  DestinationStatus,
  ReferenceOption,
} from "@/types/admin";
import { MASTER_CATEGORY_DISTRIBUTION, MASTER_CATEGORY_SEED, MASTER_DISTRICT_SEED } from "./master-data";

/**
 * Nama awal kategori & kecamatan (untuk generator). Daftar yang tampil di UI
 * dibaca service dari store data dasar (mocks/admin/master-data.ts).
 */
export const MOCK_CATEGORIES: ReferenceOption[] = MASTER_CATEGORY_SEED.map(({ id, name }) => ({ id, name }));

export const MOCK_DISTRICTS: ReferenceOption[] = MASTER_DISTRICT_SEED.map(({ id, name }) => ({ id, name }));

type Editor = DestinationListItem["updatedBy"];

const EDITORS: Editor[] = [
  { id: "adm-001", name: "Sinta" },
  { id: "adm-002", name: "Budi" },
  { id: "adm-003", name: "Maya" },
  { id: "adm-004", name: "Rudi" },
];

const TOTAL = 120;
const STATUS_TOTALS: Record<DestinationStatus, number> = { DRAFT: 18, VERIFIED: 22, PUBLISHED: 80 };

const category = (id: string) => MOCK_CATEGORIES.find((c) => c.id === id)!;
const district = (id: string) => MOCK_DISTRICTS.find((d) => d.id === id)!;
const editor = (id: string) => EDITORS.find((e) => e.id === id)!;

/* ---------- Baris yang tampil di desain (id sama dengan Ringkasan) ---------- */

const FEATURED: DestinationListItem[] = [
  {
    id: "dst-001",
    name: "Taman Lembah Aruna",
    address: "Jl. Lembah Indah No. 12, Kec. Aruna",
    category: category("objek-wisata"),
    district: district("aruna"),
    status: "PUBLISHED",
    updatedAt: "2026-10-26T09:45:00+07:00",
    updatedBy: editor("adm-001"),
  },
  {
    id: "dst-018",
    name: "Danau Seroja",
    address: "Jl. Tepi Danau No. 3, Kec. Seroja",
    category: category("objek-wisata"),
    district: district("seroja"),
    status: "VERIFIED",
    updatedAt: "2026-10-25T08:12:00+07:00",
    updatedBy: editor("adm-001"),
  },
  {
    id: "dst-042",
    name: "Kedai Bukit Senja",
    address: "Jl. Bukit Senja No. 7, Kec. Aruna",
    category: category("kuliner"),
    district: district("aruna"),
    status: "DRAFT",
    updatedAt: "2026-10-24T14:40:00+07:00",
    updatedBy: editor("adm-002"),
  },
  {
    id: "dst-057",
    name: "Wisma Seroja",
    address: "Jl. Kenari No. 21, Kec. Seroja",
    category: category("akomodasi"),
    district: district("seroja"),
    status: "VERIFIED",
    updatedAt: "2026-10-24T10:05:00+07:00",
    updatedBy: editor("adm-003"),
  },
  {
    id: "dst-063",
    name: "Angkutan Aruna",
    address: "Terminal Aruna, Jl. Raya Aruna No. 1, Kec. Aruna",
    category: category("transportasi"),
    district: district("aruna"),
    status: "DRAFT",
    updatedAt: "2026-10-24T07:30:00+07:00",
    updatedBy: editor("adm-001"),
  },
  {
    id: "dst-077",
    name: "Jelajah Puspa",
    address: "Jl. Puspa Raya No. 45, Kec. Puspa",
    category: category("kegiatan-layanan"),
    district: district("puspa"),
    status: "PUBLISHED",
    updatedAt: "2026-10-23T16:20:00+07:00",
    updatedBy: editor("adm-001"),
  },
];

/* ---------- Generator deterministik ---------- */

/** PRNG kecil (mulberry32) agar hasil selalu sama di setiap render. */
function createRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PREFIXES: Record<string, string[]> = {
  "objek-wisata": ["Air Terjun", "Pantai", "Bukit", "Taman", "Danau", "Goa", "Curug", "Hutan Pinus", "Kebun Teh"],
  kuliner: ["Kedai", "Warung", "Rumah Makan", "Kopi", "Dapur"],
  akomodasi: ["Wisma", "Homestay", "Penginapan", "Villa", "Pondok"],
  transportasi: ["Angkutan", "Ojek Wisata", "Sewa Perahu", "Shuttle"],
  "kegiatan-layanan": ["Jelajah", "Kelas Membatik", "Tur Sepeda", "Festival", "Susur Sungai"],
  "jasa-pemandu": ["Pemandu", "Pemandu Alam", "Pemandu Budaya"],
};

const PLACE_WORDS = [
  "Embun", "Senja", "Pelangi", "Mentari", "Lestari", "Kencana", "Sejuk", "Asri",
  "Batu Hijau", "Pesona", "Bening", "Ketapang", "Rindu", "Cahaya", "Teratai",
];

const STREETS = ["Merdeka", "Sudirman", "Diponegoro", "Kartini", "Pahlawan", "Mawar", "Anggrek", "Cendana", "Flamboyan"];

function pick<T>(list: T[], random: () => number): T {
  return list[Math.floor(random() * list.length)];
}

function shuffle<T>(list: T[], random: () => number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const pad = (n: number, len = 2) => String(n).padStart(len, "0");

export function buildMockDestinations(): DestinationListItem[] {
  const random = createRandom(20261026);

  // Sisa status setelah baris desain
  const remaining = { ...STATUS_TOTALS };
  FEATURED.forEach((d) => remaining[d.status]--);
  const statuses = shuffle(
    (Object.keys(remaining) as DestinationStatus[]).flatMap((s) => Array<DestinationStatus>(remaining[s]).fill(s)),
    random
  );

  // Sisa kategori setelah baris desain → total per kategori tepat 48/30/18/10/6/8
  const categoryLeft = { ...MASTER_CATEGORY_DISTRIBUTION };
  FEATURED.forEach((d) => categoryLeft[d.category.id]--);
  const categories = shuffle(
    MOCK_CATEGORIES.flatMap((c) => Array<ReferenceOption>(categoryLeft[c.id] ?? 0).fill(c)),
    random
  );
  if (categories.length !== statuses.length) {
    throw new Error("Sebaran kategori mock tidak sama dengan total destinasi.");
  }

  const usedIds = new Set(FEATURED.map((d) => d.id));
  const freeIds = Array.from({ length: TOTAL }, (_, i) => `dst-${pad(i + 1, 3)}`).filter((id) => !usedIds.has(id));
  const usedNames = new Set(FEATURED.map((d) => d.name));

  // Mulai 23 Okt 2026 pukul 12.00 WIB lalu mundur 6–30 jam per baris
  let cursor = Date.parse("2026-10-23T12:00:00+07:00");

  const generated = statuses.map((status, i): DestinationListItem => {
    const cat = categories[i];
    const dist = pick(MOCK_DISTRICTS, random);

    let name = "";
    do {
      const word = random() < 0.35 ? dist.name : pick(PLACE_WORDS, random);
      name = `${pick(PREFIXES[cat.id], random)} ${word}`;
    } while (usedNames.has(name));
    usedNames.add(name);

    cursor -= Math.round((6 + random() * 24) * 3_600_000);

    return {
      id: freeIds[i],
      name,
      address: `Jl. ${pick(STREETS, random)} No. ${1 + Math.floor(random() * 120)}, Kec. ${dist.name}`,
      category: cat,
      district: dist,
      status,
      updatedAt: toWibIso(cursor),
      updatedBy: pick(EDITORS, random),
    };
  });

  // "Warung Rasa Desa" (peringkat 3 di Statistik & KPI) menggantikan satu destinasi Kuliner
  // PUBLISHED bangkitan di Kec. Aruna: id, status, kategori, dan kecamatan tetap sama sehingga
  // total 120, sebaran kategori, dan jumlah per kecamatan tidak berubah.
  const replaced = generated.findIndex((d) => d.category.id === "kuliner" && d.status === "PUBLISHED" && d.district.id === "aruna");
  if (replaced < 0) throw new Error("Mock destinasi: tidak ada destinasi Kuliner PUBLISHED di Aruna untuk Warung Rasa Desa.");
  generated[replaced] = {
    ...generated[replaced],
    name: MOCK_WARUNG_RASA_DESA_NAME,
    address: "Jl. Lembah Indah No. 20, Kec. Aruna",
  };

  return [...FEATURED, ...generated];
}

/** Nama destinasi peringkat 3 pada desain Statistik & KPI */
export const MOCK_WARUNG_RASA_DESA_NAME = "Warung Rasa Desa";

/** ISO 8601 dengan offset +07:00 (bukan Z) agar mudah dibaca saat debugging. */
export function toWibIso(epochMs: number) {
  const d = new Date(epochMs + 7 * 3_600_000);
  return (
    `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00+07:00`
  );
}

/* ---------- "Database" in-memory ---------- */

/**
 * Penyimpanan yang bisa diubah (perubahan status). Disimpan di globalThis agar
 * tidak ter-reset oleh hot reload; hilang saat server dev dimulai ulang.
 */
const globalStore = globalThis as typeof globalThis & { __nusawisMockDestinations?: DestinationListItem[] };

export function getMockDestinationStore(): DestinationListItem[] {
  globalStore.__nusawisMockDestinations ??= buildMockDestinations();
  return globalStore.__nusawisMockDestinations;
}

export function setMockDestinationStore(items: DestinationListItem[]) {
  globalStore.__nusawisMockDestinations = items;
}

/** Penanggung jawab perubahan dalam mode mock = profil admin yang login. */
export const mockEditorFrom = (profile: AdminProfile): Editor => ({ id: profile.id, name: profile.name });
