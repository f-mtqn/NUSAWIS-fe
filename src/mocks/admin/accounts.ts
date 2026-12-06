/**
 * Data contoh (fiktif) untuk Admin › Kelola Akun & Peran.
 * HANYA diimpor oleh service layer (src/services/admin). Komponen UI menerima
 * data lewat props.
 *
 * 3.200 akun = 3 ADMIN + 12 PENGELOLA + 3.185 USER (±140 di antaranya Pelaku Usaha,
 * yaitu USER dengan sedikitnya satu usaha APPROVED — bukan peran tersendiri).
 * Enam akun pertama mengikuti desain; sisanya dibangkitkan secara deterministik.
 * Id Sinta/Budi/Maya/Rudi sama dengan "diubah oleh" di Kelola Destinasi.
 */
import type { AccountBusiness, BusinessCounts } from "@/types/admin";
import type { UserRole } from "@/types/auth";

export interface AccountRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  /** id destinasi (hanya PENGELOLA) */
  assignmentIds: string[];
  businesses: BusinessCounts;
  createdAt: string;
  lastActiveAt?: string;
}

export const MOCK_ACCOUNT_TOTAL = 3200;
const NO_BUSINESS: BusinessCounts = { approved: 0, pending: 0, rejected: 0 };

/* ---------- Akun pada desain ---------- */

const FEATURED: AccountRecord[] = [
  {
    id: "adm-001",
    name: "Sinta",
    email: "sinta@abc.go.id",
    role: "ADMIN",
    isActive: true,
    assignmentIds: [],
    businesses: NO_BUSINESS,
    createdAt: "2025-01-06T08:00:00+07:00",
    lastActiveAt: "2026-10-26T09:45:00+07:00",
  },
  {
    id: "adm-002",
    name: "Budi",
    email: "budi@contoh.id",
    role: "PENGELOLA",
    isActive: true,
    assignmentIds: ["dst-001", "dst-018"],
    businesses: NO_BUSINESS,
    createdAt: "2025-02-11T10:20:00+07:00",
    lastActiveAt: "2026-10-25T16:10:00+07:00",
  },
  {
    id: "adm-003",
    name: "Maya",
    email: "maya@contoh.id",
    role: "PENGELOLA",
    isActive: true,
    assignmentIds: ["dst-001", "dst-057"],
    businesses: NO_BUSINESS,
    createdAt: "2025-02-11T10:45:00+07:00",
    lastActiveAt: "2026-10-24T10:05:00+07:00",
  },
  {
    id: "akn-0001",
    name: "Rani",
    email: "rani@contoh.id",
    role: "USER",
    isActive: true,
    assignmentIds: [],
    businesses: { approved: 1, pending: 1, rejected: 0 },
    createdAt: "2025-06-03T19:12:00+07:00",
    lastActiveAt: "2026-10-26T09:20:00+07:00",
  },
  {
    id: "akn-0002",
    name: "Dimas",
    email: "dimas@contoh.id",
    role: "USER",
    isActive: true,
    assignmentIds: [],
    businesses: NO_BUSINESS,
    createdAt: "2025-08-17T07:40:00+07:00",
    lastActiveAt: "2026-10-20T13:02:00+07:00",
  },
  {
    id: "akn-0003",
    name: "Laila",
    email: "laila@contoh.id",
    role: "USER",
    isActive: false,
    assignmentIds: [],
    businesses: { approved: 0, pending: 1, rejected: 0 },
    createdAt: "2025-09-02T15:30:00+07:00",
    lastActiveAt: "2026-10-25T16:02:00+07:00",
  },
];

/** Usaha yang ditulis tangan (selaras dengan antrean usaha di Ringkasan). */
const FEATURED_BUSINESSES: Record<string, AccountBusiness[]> = {
  "akn-0001": [
    {
      id: "usa-087",
      name: "Warung Lembah Rani",
      destinationName: "Taman Lembah Aruna",
      status: "APPROVED",
      submittedAt: "2026-03-14T10:00:00+07:00",
    },
    {
      id: "usa-112",
      name: "Kedai Tepi Aruna",
      destinationName: "Taman Lembah Aruna",
      status: "PENDING",
      submittedAt: "2026-10-26T09:20:00+07:00",
    },
  ],
  "akn-0003": [
    {
      id: "usa-109",
      name: "Kedai Seroja",
      destinationName: "Danau Seroja",
      status: "PENDING",
      submittedAt: "2026-10-25T16:02:00+07:00",
    },
  ],
};

/* ---------- Generator deterministik ---------- */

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

const FIRST_NAMES = [
  "Agus", "Ayu", "Bayu", "Citra", "Dewi", "Eka", "Fajar", "Gita", "Hendra", "Indah", "Joko", "Kartika",
  "Lestari", "Made", "Nanda", "Oki", "Putri", "Raka", "Sari", "Tono", "Umi", "Vina", "Wahyu", "Yoga",
  "Zahra", "Arif", "Bunga", "Dian", "Galih", "Intan", "Kurnia", "Mega", "Nur", "Pandu", "Ratna", "Surya",
];
const LAST_NAMES = [
  "Pratama", "Saputra", "Wijaya", "Lestari", "Hidayat", "Santoso", "Kusuma", "Permata", "Nugroho", "Rahayu",
  "Setiawan", "Utami", "Hakim", "Purnama", "Maharani", "Siregar", "Wibowo", "Anggraini", "Firmansyah", "Puspita",
];
const DOMAINS = ["contoh.id", "surel.id", "mail.contoh.id"];

/** Tanggal ISO WIB dari epoch ms */
function toWib(ms: number) {
  const d = new Date(ms + 7 * 3_600_000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00+07:00`;
}

const CREATED_FROM = Date.parse("2025-01-10T08:00:00+07:00");
const CREATED_TO = Date.parse("2026-10-25T20:00:00+07:00");
const LAST_ACTIVE_TO = Date.parse("2026-10-26T12:00:00+07:00");

/** Total destinasi pada store (dst-001 … dst-120) untuk penugasan acak */
const DESTINATION_COUNT = 120;
const PELAKU_USAHA_TARGET = 140;

export function buildMockAccounts(): AccountRecord[] {
  const random = createRandom(20261106);
  const usedEmails = new Set(FEATURED.map((a) => a.email));
  let seq = FEATURED.filter((a) => a.id.startsWith("akn-")).length;

  const person = (role: UserRole, overrides: Partial<AccountRecord> = {}): AccountRecord => {
    const first = pick(FIRST_NAMES, random);
    const last = pick(LAST_NAMES, random);
    const base = `${first}.${last}`.toLowerCase();
    let email = `${base}@${pick(DOMAINS, random)}`;
    for (let n = 2; usedEmails.has(email); n++) email = `${base}${n}@${pick(DOMAINS, random)}`;
    usedEmails.add(email);

    const created = CREATED_FROM + random() * (CREATED_TO - CREATED_FROM);
    const active = random() > 0.2;
    seq += 1;
    return {
      id: `akn-${pad(seq, 4)}`,
      name: `${first} ${last}`,
      email,
      role,
      isActive: true,
      assignmentIds: [],
      businesses: NO_BUSINESS,
      createdAt: toWib(created),
      lastActiveAt: active ? toWib(created + random() * (LAST_ACTIVE_TO - created)) : undefined,
      ...overrides,
    };
  };

  const destinationIds = (count: number) => {
    const ids = new Set<string>();
    while (ids.size < count) ids.add(`dst-${pad(1 + Math.floor(random() * DESTINATION_COUNT), 3)}`);
    return [...ids].sort();
  };

  // 2 ADMIN tambahan (Rudi memakai id lama agar cocok dengan "diubah oleh")
  const admins: AccountRecord[] = [
    { ...person("ADMIN"), id: "adm-004", name: "Rudi", email: "rudi@abc.go.id" },
    { ...person("ADMIN"), name: "Wulan", email: "wulan@abc.go.id" },
  ];

  // 10 PENGELOLA tambahan, 1–3 destinasi; satu di antaranya nonaktif
  const managers = Array.from({ length: 10 }, (_, i) =>
    person("PENGELOLA", { assignmentIds: destinationIds(1 + Math.floor(random() * 3)), isActive: i !== 7 })
  );

  // USER sisanya: ±4% nonaktif, 139 Pelaku Usaha (+ Rani = 140), sebagian punya pengajuan tertunda/ditolak
  const userCount = MOCK_ACCOUNT_TOTAL - FEATURED.length - admins.length - managers.length;
  const usersWithApproved = new Set<number>();
  while (usersWithApproved.size < PELAKU_USAHA_TARGET - 1) usersWithApproved.add(Math.floor(random() * userCount));

  const users = Array.from({ length: userCount }, (_, i) => {
    const approved = usersWithApproved.has(i) ? (random() < 0.85 ? 1 : 2) : 0;
    const roll = random();
    const pending = roll < 0.012 ? 1 : 0;
    const rejected = roll > 0.992 ? 1 : 0;
    return person("USER", {
      isActive: random() > 0.04,
      businesses: { approved, pending, rejected },
    });
  });

  // Urutan daftar: akun desain, lalu admin, pengelola, dan pengguna
  return [...FEATURED, ...admins, ...managers, ...users];
}

/** Daftar usaha untuk panel "Lihat akun" (deterministik dari id & jumlahnya). */
export function buildMockAccountBusinesses(account: AccountRecord, destinationName: (index: number) => string): AccountBusiness[] {
  if (FEATURED_BUSINESSES[account.id]) return FEATURED_BUSINESSES[account.id];
  const seed = Number(account.id.replace(/\D/g, "")) || 1;
  const random = createRandom(seed * 7919);
  const kinds = ["Warung", "Kedai", "Homestay", "Sewa Sepeda", "Toko Oleh-oleh", "Jasa Foto"];
  const owner = account.name.split(" ")[0];
  const entries: AccountBusiness["status"][] = [
    ...Array<AccountBusiness["status"]>(account.businesses.approved).fill("APPROVED"),
    ...Array<AccountBusiness["status"]>(account.businesses.pending).fill("PENDING"),
    ...Array<AccountBusiness["status"]>(account.businesses.rejected).fill("REJECTED"),
  ];
  return entries.map((status, i) => ({
    id: `usa-${pad(200 + ((seed * 13 + i) % 800), 3)}`,
    name: `${pick(kinds, random)} ${owner}`,
    destinationName: destinationName(Math.floor(random() * DESTINATION_COUNT)),
    status,
    submittedAt: toWib(Date.parse(account.createdAt) + (i + 1) * 9 * 86_400_000),
  }));
}

/* ---------- "Database" in-memory ---------- */

const globalStore = globalThis as typeof globalThis & { __nusawisMockAccounts?: AccountRecord[] };

export function getMockAccountStore(): AccountRecord[] {
  globalStore.__nusawisMockAccounts ??= buildMockAccounts();
  return globalStore.__nusawisMockAccounts;
}

export function setMockAccountStore(accounts: AccountRecord[]) {
  globalStore.__nusawisMockAccounts = accounts;
}
