/**
 * Data contoh (fiktif) untuk Admin › Verifikasi Usaha.
 * HANYA diimpor oleh service layer (src/services/admin). Komponen UI menerima
 * data lewat props.
 *
 * SATU sumber data pengajuan usaha: 44 pengajuan = 12 PENDING + 28 APPROVED +
 * 4 REJECTED. Ringkasan (antrean usaha) dan Kelola Akun & Peran (jumlah usaha,
 * Pelaku Usaha) menghitung ulang dari store ini, jadi angkanya selalu cocok.
 *
 * Record hanya menyimpan id pemilik/destinasi/kategori; nama dibaca service dari
 * store akun, destinasi, dan data dasar sehingga perubahan nama ikut tampil.
 * Lima pengajuan pertama mengikuti desain; sisanya dibangkitkan deterministik.
 * Waktu pengajuan/keputusan desain sama dengan Riwayat Perubahan (catatan audit
 * pengajuan diturunkan dari store ini).
 */
import type { BusinessSubmissionDecision, BusinessSubmissionPhoto, BusinessSubmissionStatus } from "@/types/admin";
import { getMockAccountStore } from "./accounts";
import { mockPhotoUrl } from "./destination-form";
import { getMockDestinationStore, toWibIso } from "./destinations";

export interface BusinessSubmissionRecord {
  id: string;
  businessName: string;
  categoryId: string;
  ownerId: string;
  destinationId: string;
  submittedAt: string;
  status: BusinessSubmissionStatus;
  description: string;
  address: string;
  phone: string;
  /** Nomor identitas pemilik yang sudah disamarkan */
  identityNumber: string;
  photos: BusinessSubmissionPhoto[];
  /** Ada bila status bukan PENDING */
  decision?: BusinessSubmissionDecision;
}

export const MOCK_SUBMISSION_TOTALS: Record<BusinessSubmissionStatus, number> = { PENDING: 12, APPROVED: 28, REJECTED: 4 };

const SINTA = { id: "adm-001", name: "Sinta" };
const RUDI = { id: "adm-004", name: "Rudi" };

const PHOTO_CAPTIONS = ["Tampak depan usaha", "Area pelayanan", "Papan nama & jam buka"];

function photosFor(id: string, name: string, count: number, seed: number): BusinessSubmissionPhoto[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${id}-foto-${i + 1}`,
    url: mockPhotoUrl(name, seed + i),
    caption: PHOTO_CAPTIONS[i % PHOTO_CAPTIONS.length],
  }));
}

/* ---------- Pengajuan pada desain ---------- */

const FEATURED: BusinessSubmissionRecord[] = [
  {
    id: "usa-112",
    businessName: "Kedai Tepi Aruna",
    categoryId: "kuliner",
    ownerId: "akn-0001",
    destinationId: "dst-001",
    submittedAt: "2026-10-26T10:00:00+07:00",
    status: "PENDING",
    description: "Kedai minuman dan camilan khas Aruna di tepi jalur pejalan kaki menuju gardu pandang.",
    address: "Kios 4, Jl. Lembah Indah No. 12, Kec. Aruna (±150 m dari pintu masuk)",
    phone: "0812-3301-4471",
    identityNumber: "3302 •••• •••• 0012",
    photos: photosFor("usa-112", "Kedai Tepi Aruna", 3, 1),
  },
  {
    id: "usa-109",
    businessName: "Kedai Seroja",
    categoryId: "kuliner",
    ownerId: "akn-0003",
    destinationId: "dst-018",
    submittedAt: "2026-10-26T10:15:00+07:00",
    status: "PENDING",
    description: "Warung ikan bakar dan wedang jahe di sisi timur dermaga Danau Seroja.",
    address: "Jl. Tepi Danau No. 5, Kec. Seroja (sisi timur dermaga)",
    phone: "0813-2290-1185",
    identityNumber: "3302 •••• •••• 0457",
    photos: photosFor("usa-109", "Kedai Seroja", 2, 2),
  },
  {
    id: "usa-087",
    businessName: "Warung Rasa Desa",
    categoryId: "kuliner",
    ownerId: "akn-0001",
    destinationId: "dst-001",
    submittedAt: "2026-10-22T10:00:00+07:00",
    status: "APPROVED",
    description: "Warung makan rumahan dengan menu nasi liwet, sayur lodeh, dan aneka gorengan.",
    address: "Jl. Lembah Indah No. 20, Kec. Aruna (area parkir timur)",
    phone: "0812-3301-4471",
    identityNumber: "3302 •••• •••• 0012",
    photos: photosFor("usa-087", "Warung Rasa Desa", 3, 3),
    decision: { status: "APPROVED", decidedAt: "2026-10-24T11:30:00+07:00", decidedBy: SINTA },
  },
  {
    id: "usa-104",
    businessName: "Sewa Sepeda Aruna",
    categoryId: "transportasi",
    ownerId: "akn-0002",
    destinationId: "dst-001",
    submittedAt: "2026-10-24T13:30:00+07:00",
    status: "REJECTED",
    description: "Penyewaan sepeda gunung dan sepeda keluarga untuk berkeliling jalur Taman Lembah Aruna.",
    address: "Jl. Raya Aruna No. 88, Kec. Aruna",
    phone: "0857-4410-2093",
    identityNumber: "3302 •••• •••• 0938",
    photos: photosFor("usa-104", "Sewa Sepeda Aruna", 1, 4),
    decision: {
      status: "REJECTED",
      decidedAt: "2026-10-24T15:00:00+07:00",
      decidedBy: SINTA,
      reason:
        "Foto belum menunjukkan armada sepeda dan alamat berada ±3 km dari Taman Lembah Aruna. Unggah foto armada terbaru dan alamat titik sewa di area destinasi, lalu ajukan kembali.",
    },
  },
  {
    id: "usa-098",
    businessName: "Tur Puspa",
    categoryId: "jasa-pemandu",
    ownerId: "akn-0004",
    destinationId: "dst-077",
    submittedAt: "2026-10-23T09:10:00+07:00",
    status: "APPROVED",
    description: "Pemandu lokal bersertifikat untuk tur budaya dan kerajinan di kawasan Jelajah Puspa.",
    address: "Jl. Puspa Raya No. 45, Kec. Puspa (titik kumpul pendopo)",
    phone: "0821-7781-3302",
    identityNumber: "3302 •••• •••• 0764",
    photos: photosFor("usa-098", "Tur Puspa", 2, 5),
    decision: { status: "APPROVED", decidedAt: "2026-10-24T14:00:00+07:00", decidedBy: SINTA },
  },
];

/* ---------- Generator deterministik ---------- */

/** Id pengajuan yang tampil di desain (dipakai juga oleh Verifikasi Pengelola). */
export const MOCK_FEATURED_SUBMISSION_IDS = FEATURED.map((s) => s.id);


function createRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(list: T[], random: () => number) => list[Math.floor(random() * list.length)];
const pad = (n: number, len = 2) => String(n).padStart(len, "0");

function shuffle<T>(list: T[], random: () => number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Jenis usaha per kategori: [awalan nama, deskripsi] */
const KINDS: Record<string, [string, string][]> = {
  kuliner: [
    ["Warung", "Warung makan dengan menu rumahan dan minuman hangat untuk pengunjung."],
    ["Kedai", "Kedai kopi dan camilan lokal dengan tempat duduk teduh."],
    ["Dapur", "Dapur katering kecil yang melayani pesanan rombongan wisata."],
    ["Toko Oleh-oleh", "Toko oleh-oleh makanan khas dan kerajinan warga sekitar."],
  ],
  akomodasi: [
    ["Homestay", "Kamar inap rumahan dengan sarapan, cocok untuk keluarga."],
    ["Pondok", "Pondok kayu sederhana dengan kamar mandi dalam."],
  ],
  transportasi: [
    ["Sewa Sepeda", "Penyewaan sepeda harian untuk berkeliling kawasan wisata."],
    ["Ojek Wisata", "Layanan ojek wisata dengan pengemudi yang mengenal rute setempat."],
    ["Sewa Perahu", "Perahu dayung dan perahu motor kecil untuk wisata air."],
  ],
  "jasa-pemandu": [
    ["Pemandu", "Pemandu lokal untuk tur jalan kaki dan cerita sejarah setempat."],
    ["Tur", "Paket tur setengah hari dengan pemandu berpengalaman."],
  ],
  "kegiatan-layanan": [
    ["Jasa Foto", "Jasa foto wisata dan cetak instan di titik foto populer."],
    ["Kelas", "Kelas singkat kerajinan tangan bersama perajin setempat."],
  ],
};
/** Bobot kategori usaha (kuliner paling banyak) */
const CATEGORY_POOL = [
  "kuliner", "kuliner", "kuliner", "kuliner", "akomodasi", "akomodasi",
  "transportasi", "transportasi", "jasa-pemandu", "kegiatan-layanan",
];

const REJECTION_REASONS = [
  "Foto usaha buram dan tidak menunjukkan papan nama. Unggah foto tampak depan yang jelas lalu ajukan kembali.",
  "Nama pada identitas tidak sesuai dengan nama akun pemilik. Perbarui data identitas lalu ajukan kembali.",
  "Alamat usaha tidak berada di area destinasi terkait. Pilih destinasi yang sesuai atau perbaiki alamat.",
];

const DECIDED_FROM = Date.parse("2026-03-02T08:00:00+07:00");
const DECIDED_TO = Date.parse("2026-10-20T17:00:00+07:00");
const DECIDED_CAP = Date.parse("2026-10-24T11:00:00+07:00");
const PENDING_FROM = Date.parse("2026-10-15T08:00:00+07:00");
const PENDING_TO = Date.parse("2026-10-24T11:00:00+07:00");

/** Akun desain (pemiliknya ditulis tangan di atas) */
const FEATURED_OWNER_IDS = new Set(["akn-0001", "akn-0002", "akn-0003", "akn-0004"]);

export function buildMockBusinessSubmissions(): BusinessSubmissionRecord[] {
  const random = createRandom(20261126);

  const remaining = { ...MOCK_SUBMISSION_TOTALS };
  FEATURED.forEach((s) => remaining[s.status]--);
  const statuses = shuffle(
    (Object.keys(remaining) as BusinessSubmissionStatus[]).flatMap((s) => Array<BusinessSubmissionStatus>(remaining[s]).fill(s)),
    random
  );

  // Pemilik: USER aktif hasil generator; lima di antaranya punya dua pengajuan
  const users = getMockAccountStore().filter((a) => a.role === "USER" && a.isActive && !FEATURED_OWNER_IDS.has(a.id));
  const distinct = new Set<number>();
  while (distinct.size < statuses.length - 5) distinct.add(Math.floor(random() * users.length));
  const ownerIndexes = [...distinct];
  const owners = shuffle([...ownerIndexes, ...ownerIndexes.slice(0, 5)], random).map((i) => users[i]);

  // Destinasi yang sudah terverifikasi/terbit
  const destinations = getMockDestinationStore().filter((d) => d.status !== "DRAFT");
  const usedNames = new Set(FEATURED.map((s) => s.businessName));

  const drafts = statuses.map((status, i) => {
    const owner = owners[i];
    const destination = pick(destinations, random);
    const categoryId = pick(CATEGORY_POOL, random);
    const [prefix, description] = pick(KINDS[categoryId], random);
    const firstName = owner.name.split(" ")[0];
    const place = destination.name.split(" ").slice(-1)[0];

    let businessName = `${prefix} ${random() < 0.5 ? firstName : place}`;
    for (let n = 2; usedNames.has(businessName); n++) businessName = `${prefix} ${firstName} ${place}${n > 2 ? ` ${n}` : ""}`;
    usedNames.add(businessName);

    const pending = status === "PENDING";
    const submitted = pending
      ? PENDING_FROM + random() * (PENDING_TO - PENDING_FROM)
      : DECIDED_FROM + random() * (DECIDED_TO - DECIDED_FROM);
    const decided = Math.min(submitted + (1 + random() * 3) * 86_400_000, DECIDED_CAP);
    const seed = Math.floor(random() * 1000);

    return {
      status,
      submitted,
      record: {
        businessName,
        categoryId,
        ownerId: owner.id,
        destinationId: destination.id,
        submittedAt: toWibIso(submitted),
        status,
        description,
        address: `${destination.address} (area ${destination.name})`,
        phone: `08${12 + (seed % 10)}-${pad((seed * 37 + 1000) % 10000, 4)}-${pad((seed * 91 + 1234) % 10000, 4)}`,
        identityNumber: `3302 •••• •••• ${pad(seed, 4)}`,
        decision: pending
          ? undefined
          : {
              status: status as Exclude<BusinessSubmissionStatus, "PENDING">,
              decidedAt: toWibIso(decided),
              decidedBy: random() < 0.6 ? SINTA : RUDI,
              reason: status === "REJECTED" ? pick(REJECTION_REASONS, random) : undefined,
            },
      },
      photoCount: 1 + Math.floor(random() * 3),
      seed,
    };
  });

  // Id berurutan menurut tanggal pengajuan, melewati id pengajuan desain
  const featuredIds = new Set(FEATURED.map((s) => s.id));
  let next = 60;
  const generated = drafts
    .sort((a, b) => a.submitted - b.submitted)
    .map(({ record, photoCount, seed }): BusinessSubmissionRecord => {
      while (featuredIds.has(`usa-${pad(next, 3)}`)) next++;
      const id = `usa-${pad(next++, 3)}`;
      return { ...record, id, photos: photosFor(id, record.businessName, photoCount, seed) };
    });

  return [...FEATURED, ...generated];
}

/* ---------- "Database" in-memory ---------- */

const globalStore = globalThis as typeof globalThis & { __nusawisMockSubmissions?: BusinessSubmissionRecord[] };

export function getMockSubmissionStore(): BusinessSubmissionRecord[] {
  globalStore.__nusawisMockSubmissions ??= buildMockBusinessSubmissions();
  return globalStore.__nusawisMockSubmissions;
}

export function setMockSubmissionStore(records: BusinessSubmissionRecord[]) {
  globalStore.__nusawisMockSubmissions = records;
}
