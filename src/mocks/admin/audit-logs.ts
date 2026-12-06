/**
 * Data contoh (fiktif) untuk Admin › Riwayat Perubahan (Audit Log).
 * HANYA diimpor oleh service layer (src/services/admin). Komponen UI menerima
 * data lewat props.
 *
 * Isi store:
 *  - catatan pengajuan & keputusan yang DITURUNKAN dari store Verifikasi Usaha,
 *    sehingga pemilik, destinasi, pemutus, dan waktunya selalu cocok (3 baris
 *    desain berasal dari sini: Kedai Seroja, Kedai Tepi Aruna, Sewa Sepeda Aruna);
 *  - 3 catatan desain lain (Danau Seroja, Maya, Taman Lembah Aruna) ditulis tangan;
 *  - catatan lain yang dibangkitkan deterministik dari store destinasi, akun, dan
 *    data dasar (pelaku ADMIN/PENGELOLA/USER yang benar-benar ada).
 * Jumlahnya diatur agar rentang bawaan (20–26 Okt 2026) berisi tepat 286 catatan.
 *
 * Catatan bersifat snapshot (nama & peran saat aksi terjadi) dan HANYA-BACA:
 * store ini hanya bisa DITAMBAH lewat `appendMockAuditLog` (dipanggil service saat
 * modul admin lain mengubah data), tidak pernah diubah atau dihapus.
 */
import type {
  AuditActionType,
  AuditActor,
  AuditFieldChange,
  AuditLogDetail,
  AuditSnapshotField,
  AuditTarget,
  DestinationListItem,
  DestinationStatus,
} from "@/types/admin";
import { getMockAccountStore, type AccountRecord } from "./accounts";
import { getMockSubmissionStore, type BusinessSubmissionRecord } from "./business-submissions";
import { getMockDestinationDetail } from "./destination-form";
import { getMockDestinationStore, toWibIso } from "./destinations";
import { getMockMasterDataStore } from "./master-data";

/** "Hari ini" dataset mock (sama dengan periode bawaan Ringkasan). */
export const MOCK_AUDIT_TODAY = "2026-10-26";
/** Jumlah catatan pada rentang bawaan 20–26 Okt 2026 (desain). */
export const MOCK_AUDIT_DEFAULT_RANGE_TOTAL = 286;

const RANGE_FROM = Date.parse("2026-10-20T00:00:00+07:00");
/** Catatan desain terlama di halaman 1 (penolakan Sewa Sepeda Aruna); catatan bangkitan pada rentang bawaan dibuat lebih awal. */
const FEATURED_CUTOFF = Date.parse("2026-10-24T15:00:00+07:00");
const HISTORY_FROM = Date.parse("2026-09-01T00:00:00+07:00");
const HISTORY_COUNT = 340;

/* ---------- Utilitas ---------- */

function createRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Random = () => number;
const pick = <T>(list: T[], random: Random) => list[Math.floor(random() * list.length)];
const pad = (n: number, len = 2) => String(n).padStart(len, "0");

export const formatHoursValue = (hours: { open: string; close: string }) => `${hours.open}–${hours.close}`;

/** Snapshot pelaku dari record akun */
export const actorFromAccount = (a: Pick<AccountRecord, "id" | "name" | "email" | "role">): AuditActor => ({
  id: a.id,
  name: a.name,
  email: a.email,
  role: a.role,
});

/** Entri tanpa id & waktu (diisi saat masuk store) */
export type AuditLogDraft = Omit<AuditLogDetail, "id" | "occurredAt" | "fieldCount"> &
  ({ detailKind: "snapshot"; fields: AuditSnapshotField[] } | { detailKind: "diff"; changes: AuditFieldChange[] });

function finalize(draft: AuditLogDraft, id: string, occurredAt: string): AuditLogDetail {
  const fieldCount = draft.detailKind === "diff" ? draft.changes.length : draft.fields.length;
  return { ...draft, id, occurredAt, fieldCount } as AuditLogDetail;
}

/* ---------- Pembentuk catatan (dipakai juga oleh service untuk catatan baru) ---------- */

export function submissionTarget(record: Pick<BusinessSubmissionRecord, "id" | "businessName">): AuditTarget {
  return { type: "BUSINESS", id: record.id, name: record.businessName };
}

export function destinationTarget(d: Pick<DestinationListItem, "id" | "name">): AuditTarget {
  return { type: "DESTINATION", id: d.id, name: d.name };
}

export function accountTarget(a: Pick<AccountRecord, "id" | "name">): AuditTarget {
  return { type: "ACCOUNT", id: a.id, name: a.name };
}

/** Rincian pengajuan usaha saat diterima sistem */
export function submissionSnapshot(record: BusinessSubmissionRecord): AuditSnapshotField[] {
  const category = getMockMasterDataStore().categories.find((c) => c.id === record.categoryId)?.name ?? record.categoryId;
  const destination = getMockDestinationStore().find((d) => d.id === record.destinationId)?.name ?? record.destinationId;
  return [
    { field: "businessName", label: "Nama usaha", value: record.businessName },
    { field: "category", label: "Kategori", value: category },
    { field: "destination", label: "Destinasi terkait", value: destination },
    { field: "address", label: "Alamat usaha", value: record.address },
    { field: "phone", label: "Telepon", value: record.phone },
    { field: "description", label: "Deskripsi", value: record.description, format: "longtext" },
    { field: "photos", label: "Jumlah foto", value: record.photos.length, format: "number" },
    { field: "status", label: "Status awal", value: "PENDING", format: "businessStatus" },
  ];
}

export function submissionCreatedDraft(record: BusinessSubmissionRecord, owner: AuditActor): AuditLogDraft {
  return {
    target: submissionTarget(record),
    action: "CREATE",
    summary: "Pengajuan diterima",
    actor: owner,
    source: "PUBLIC_SITE",
    detailKind: "snapshot",
    fields: submissionSnapshot(record),
  };
}

export function submissionDecisionDraft(
  record: Pick<BusinessSubmissionRecord, "id" | "businessName">,
  decision: { status: "APPROVED" | "REJECTED"; reason?: string },
  decidedBy: AuditActor
): AuditLogDraft {
  return {
    target: submissionTarget(record),
    action: "VERIFY",
    summary: decision.status === "APPROVED" ? "Setujui pengajuan" : "Tolak pengajuan",
    actor: decidedBy,
    source: "ADMIN_PANEL",
    note: decision.status === "REJECTED" ? decision.reason : undefined,
    detailKind: "diff",
    changes: [{ field: "status", label: "Status pengajuan", before: "PENDING", after: decision.status, format: "businessStatus" }],
  };
}

/** Ringkasan aksi perubahan status destinasi */
export function destinationStatusAction(to: DestinationStatus): { action: AuditActionType; summary: string } {
  if (to === "VERIFIED") return { action: "VERIFY", summary: "Verifikasi destinasi" };
  if (to === "PUBLISHED") return { action: "UPDATE", summary: "Terbitkan destinasi" };
  return { action: "UPDATE", summary: "Kembalikan ke draf" };
}

/* ---------- Catatan desain ---------- */

type Timed = { at: number; draft: AuditLogDraft };

function featuredLogs(lookup: Lookups): Timed[] {
  const { account, destination, destinationName } = lookup;
  const at = (iso: string) => Date.parse(iso);

  const seroja = destination("dst-018");
  const serojaDetail = getMockDestinationDetail(seroja);
  const aruna = destination("dst-001");
  const arunaDetail = getMockDestinationDetail(aruna);
  const maya = account("adm-003");

  return [
    {
      at: at("2026-10-26T09:45:00+07:00"),
      draft: {
        target: destinationTarget(seroja),
        action: "UPDATE",
        summary: "Ubah status & kapasitas",
        actor: actorFromAccount(account("adm-001")),
        source: "ADMIN_PANEL",
        detailKind: "diff",
        changes: [
          { field: "status", label: "Status", before: "DRAFT", after: seroja.status, format: "destinationStatus" },
          {
            field: "capacity",
            label: "Kapasitas (orang)",
            before: Math.max(50, serojaDetail.capacity - 50),
            after: serojaDetail.capacity,
            format: "number",
          },
        ],
      },
    },
    {
      at: at("2026-10-25T16:20:00+07:00"),
      draft: {
        target: accountTarget(maya),
        action: "ASSIGN",
        summary: "Tugaskan destinasi",
        actor: actorFromAccount(account("adm-001")),
        source: "ADMIN_PANEL",
        detailKind: "diff",
        changes: [
          {
            field: "assignments",
            label: "Destinasi ditugaskan",
            before: maya.assignmentIds.slice(0, -1).map(destinationName),
            after: maya.assignmentIds.map(destinationName),
            format: "list",
          },
        ],
      },
    },
    {
      at: at("2026-10-25T14:30:00+07:00"),
      draft: {
        target: destinationTarget(aruna),
        action: "UPDATE",
        summary: "Ubah jam buka",
        actor: actorFromAccount(account("adm-002")),
        source: "PENGELOLA_PANEL",
        detailKind: "diff",
        changes: [
          {
            field: "hours",
            label: "Jam buka",
            before: formatHoursValue({ ...arunaDetail.hours, close: "16:00" }),
            after: formatHoursValue(arunaDetail.hours),
          },
        ],
      },
    },
  ];
}

/* ---------- Catatan turunan Verifikasi Usaha ---------- */

function submissionLogs(lookup: Lookups): Timed[] {
  const logs: Timed[] = [];
  for (const record of getMockSubmissionStore()) {
    const owner = lookup.accounts.get(record.ownerId);
    if (owner) {
      logs.push({ at: Date.parse(record.submittedAt), draft: submissionCreatedDraft(record, actorFromAccount(owner)) });
    }
    const decision = record.decision;
    const decider = decision && lookup.accounts.get(decision.decidedBy.id);
    if (decision && decider) {
      logs.push({ at: Date.parse(decision.decidedAt), draft: submissionDecisionDraft(record, decision, actorFromAccount(decider)) });
    }
  }
  return logs;
}

/* ---------- Catatan bangkitan ---------- */

interface Lookups {
  accounts: Map<string, AccountRecord>;
  account: (id: string) => AccountRecord;
  destination: (id: string) => DestinationListItem;
  destinationName: (id: string) => string;
}

function createLookups(): Lookups {
  const accounts = new Map(getMockAccountStore().map((a) => [a.id, a]));
  const destinations = new Map(getMockDestinationStore().map((d) => [d.id, d]));
  const need = <T>(map: Map<string, T>, id: string) => {
    const value = map.get(id);
    if (!value) throw new Error(`Data mock audit: "${id}" tidak ditemukan.`);
    return value;
  };
  return {
    accounts,
    account: (id) => need(accounts, id),
    destination: (id) => need(destinations, id),
    destinationName: (id) => destinations.get(id)?.name ?? id,
  };
}

const HOURS_OPEN = ["06:00", "07:00", "08:00", "09:00"];
const HOURS_CLOSE = ["16:00", "17:00", "18:00", "21:00"];
const DESCRIPTION_SUFFIXES = [
  "Tersedia jalur ramah keluarga dan area istirahat.",
  "Pengunjung disarankan datang pagi hari agar tidak ramai.",
  "Kini dilengkapi papan informasi dwibahasa.",
  "Akses jalan sudah diperbaiki dan dapat dilalui bus sedang.",
];

function buildGenerator(lookup: Lookups, random: Random) {
  const allAccounts = [...lookup.accounts.values()];
  const admins = allAccounts.filter((a) => a.role === "ADMIN");
  const sinta = lookup.account("adm-001");
  const managers = allAccounts.filter((a) => a.role === "PENGELOLA" && a.assignmentIds.length > 0);
  const users = allAccounts.filter((a) => a.role === "USER").slice(0, 900);
  const destinations = getMockDestinationStore();
  const master = getMockMasterDataStore();

  // Sinta paling aktif (sesuai desain), admin lain bergantian
  const admin = () => actorFromAccount(random() < 0.55 ? sinta : pick(admins, random));
  const destinationOf = (manager: AccountRecord) => lookup.destination(pick(manager.assignmentIds, random));

  type Template = { weight: number; make: () => AuditLogDraft };

  const managerEdit = (summary: string, changes: (d: DestinationListItem) => AuditFieldChange[]): Template["make"] => () => {
    const manager = pick(managers, random);
    const d = destinationOf(manager);
    return {
      target: destinationTarget(d),
      action: "UPDATE",
      summary,
      actor: actorFromAccount(manager),
      source: "PENGELOLA_PANEL",
      detailKind: "diff",
      changes: changes(d),
    };
  };

  const templates: Template[] = [
    {
      // Pendaftaran akun wisatawan
      weight: 18,
      make: () => {
        const user = pick(users, random);
        return {
          target: accountTarget(user),
          action: "CREATE",
          summary: "Pendaftaran akun",
          actor: actorFromAccount(user),
          source: "PUBLIC_SITE",
          detailKind: "snapshot",
          fields: [
            { field: "name", label: "Nama", value: user.name },
            { field: "email", label: "Surel", value: user.email },
            { field: "role", label: "Peran", value: "USER", format: "role" },
            { field: "status", label: "Status akun", value: "Aktif" },
          ],
        };
      },
    },
    {
      weight: 9,
      make: managerEdit("Ubah jam buka", () => {
        const open = pick(HOURS_OPEN, random);
        const before = pick(HOURS_CLOSE, random);
        const after = pick(HOURS_CLOSE.filter((c) => c !== before), random);
        return [{ field: "hours", label: "Jam buka", before: `${open}–${before}`, after: `${open}–${after}` }];
      }),
    },
    {
      weight: 7,
      make: managerEdit("Ubah harga tiket", () => {
        const min = 5_000 * (1 + Math.floor(random() * 4));
        const raise = 5_000 * (1 + Math.floor(random() * 2));
        return [
          { field: "price.min", label: "Harga minimum", before: min, after: min + raise, format: "currency" },
          { field: "price.max", label: "Harga maksimum", before: min + 10_000, after: min + 10_000 + raise, format: "currency" },
        ];
      }),
    },
    {
      weight: 6,
      make: managerEdit("Ubah kapasitas", () => {
        const before = 50 * (1 + Math.floor(random() * 6));
        return [{ field: "capacity", label: "Kapasitas (orang)", before, after: before + 50 * (random() < 0.7 ? 1 : -1), format: "number" }];
      }),
    },
    {
      weight: 5,
      make: managerEdit("Ubah fasilitas", () => {
        const names = master.facilities.map((f) => f.name);
        const before = names.filter(() => random() < 0.6);
        const missing = names.filter((n) => !before.includes(n));
        const after = missing.length ? [...before, pick(missing, random)] : before.slice(1);
        return [{ field: "facilities", label: "Fasilitas", before, after, format: "list" }];
      }),
    },
    {
      weight: 4,
      make: managerEdit("Perbarui foto", () => {
        const before = 1 + Math.floor(random() * 3);
        return [{ field: "photos", label: "Jumlah foto", before, after: before + 1, format: "number" }];
      }),
    },
    {
      // Perubahan status oleh admin
      weight: 14,
      make: () => {
        const d = pick(destinations, random);
        const from: DestinationStatus = d.status === "DRAFT" ? "DRAFT" : d.status === "VERIFIED" ? "DRAFT" : "VERIFIED";
        const to: DestinationStatus = d.status === "DRAFT" ? "VERIFIED" : d.status;
        const { action, summary } = destinationStatusAction(to);
        return {
          target: destinationTarget(d),
          action,
          summary,
          actor: admin(),
          source: "ADMIN_PANEL",
          detailKind: "diff",
          changes: [{ field: "status", label: "Status", before: from, after: to, format: "destinationStatus" }],
        };
      },
    },
    {
      weight: 5,
      make: () => {
        const d = pick(destinations, random);
        const detail = getMockDestinationDetail(d);
        return {
          target: destinationTarget(d),
          action: "CREATE",
          summary: "Tambah destinasi",
          actor: admin(),
          source: "ADMIN_PANEL",
          detailKind: "snapshot",
          fields: [
            { field: "name", label: "Nama destinasi", value: d.name },
            { field: "category", label: "Kategori", value: d.category.name },
            { field: "district", label: "Kecamatan", value: d.district.name },
            { field: "address", label: "Alamat", value: d.address },
            { field: "hours", label: "Jam buka", value: formatHoursValue(detail.hours) },
            { field: "capacity", label: "Kapasitas (orang)", value: detail.capacity, format: "number" },
            { field: "status", label: "Status awal", value: "DRAFT", format: "destinationStatus" },
          ],
        };
      },
    },
    {
      weight: 5,
      make: () => {
        const d = pick(destinations, random);
        const base = `${d.name} berada di Kecamatan ${d.district.name}.`;
        return {
          target: destinationTarget(d),
          action: "UPDATE",
          summary: "Ubah deskripsi",
          actor: admin(),
          source: "ADMIN_PANEL",
          detailKind: "diff",
          changes: [
            { field: "description", label: "Deskripsi", before: base, after: `${base} ${pick(DESCRIPTION_SUFFIXES, random)}`, format: "longtext" },
          ],
        };
      },
    },
    {
      weight: 7,
      make: () => {
        const manager = pick(managers, random);
        const current = manager.assignmentIds.map(lookup.destinationName);
        const release = current.length > 1 && random() < 0.3;
        return {
          target: accountTarget(manager),
          action: "ASSIGN",
          summary: release ? "Lepas penugasan" : "Tugaskan destinasi",
          actor: admin(),
          source: "ADMIN_PANEL",
          detailKind: "diff",
          changes: [
            {
              field: "assignments",
              label: "Destinasi ditugaskan",
              before: release ? [...current, pick(destinations, random).name] : current.slice(0, -1),
              after: current,
              format: "list",
            },
          ],
        };
      },
    },
    {
      weight: 3,
      make: () => {
        const manager = pick(managers, random);
        return {
          target: accountTarget(manager),
          action: "UPDATE",
          summary: "Ubah peran",
          actor: admin(),
          source: "ADMIN_PANEL",
          detailKind: "diff",
          changes: [{ field: "role", label: "Peran", before: "USER", after: "PENGELOLA", format: "role" }],
        };
      },
    },
    {
      weight: 3,
      make: () => {
        const account = pick(allAccounts.slice(0, 400), random);
        const deactivate = !account.isActive;
        return {
          target: accountTarget(account),
          action: "UPDATE",
          summary: deactivate ? "Nonaktifkan akun" : "Aktifkan akun",
          actor: admin(),
          source: "ADMIN_PANEL",
          detailKind: "diff",
          changes: [
            { field: "isActive", label: "Status akun", before: deactivate ? "Aktif" : "Nonaktif", after: deactivate ? "Nonaktif" : "Aktif" },
          ],
        };
      },
    },
    {
      weight: 4,
      make: () => {
        const category = pick(master.categories, random);
        return {
          target: { type: "MASTER_DATA", id: category.id, name: category.name, subtype: "Kategori" },
          action: "UPDATE",
          summary: "Ubah deskripsi kategori",
          actor: admin(),
          source: "ADMIN_PANEL",
          detailKind: "diff",
          changes: [
            {
              field: "description",
              label: "Deskripsi",
              before: category.description.replace(/\.$/, "").split(",")[0] + ".",
              after: category.description,
              format: "longtext",
            },
          ],
        };
      },
    },
    {
      weight: 3,
      make: () => {
        const facility = pick(master.facilities, random);
        const active = random() < 0.5;
        return {
          target: { type: "MASTER_DATA", id: facility.id, name: facility.name, subtype: "Fasilitas" },
          action: "UPDATE",
          summary: active ? "Aktifkan fasilitas" : "Nonaktifkan fasilitas",
          actor: admin(),
          source: "ADMIN_PANEL",
          detailKind: "diff",
          changes: [{ field: "active", label: "Dapat dipilih", before: !active, after: active, format: "boolean" }],
        };
      },
    },
    {
      weight: 1,
      make: () => {
        const quiet = 30 + 5 * Math.floor(random() * 3);
        return {
          target: { type: "MASTER_DATA", id: "ambang-keramaian", name: "Ambang keramaian", subtype: "Ambang keramaian" },
          action: "UPDATE",
          summary: "Ubah ambang keramaian",
          actor: actorFromAccount(sinta),
          source: "ADMIN_PANEL",
          detailKind: "diff",
          changes: [
            { field: "quietBelow", label: "Batas sepi", before: quiet, after: quiet + 5, format: "percent" },
            { field: "busyAbove", label: "Batas ramai", before: 70, after: 75, format: "percent" },
          ],
        };
      },
    },
    {
      weight: 2,
      make: () => {
        const district = pick(master.districts, random);
        const shift = (n: number) => +(n + (random() - 0.5) * 0.01).toFixed(4);
        return {
          target: { type: "MASTER_DATA", id: district.id, name: district.name, subtype: "Kecamatan" },
          action: "UPDATE",
          summary: "Ubah titik tengah kecamatan",
          actor: admin(),
          source: "ADMIN_PANEL",
          detailKind: "diff",
          changes: [
            {
              field: "center",
              label: "Titik tengah (lat, lng)",
              before: `${shift(district.center.lat)}, ${shift(district.center.lng)}`,
              after: `${district.center.lat}, ${district.center.lng}`,
            },
          ],
        };
      },
    },
  ];

  const totalWeight = templates.reduce((sum, t) => sum + t.weight, 0);
  return (): AuditLogDraft => {
    let roll = random() * totalWeight;
    for (const t of templates) {
      roll -= t.weight;
      if (roll < 0) return t.make();
    }
    return templates[0].make();
  };
}

/** Waktu acak pada jam kerja (07.00–20.59 WIB) di antara dua batas */
function randomWorkTime(random: Random, from: number, to: number) {
  for (;;) {
    const t = from + random() * (to - from);
    const hour = new Date(t + 7 * 3_600_000).getUTCHours();
    if (hour >= 7 && hour <= 20) return Math.floor(t / 60_000) * 60_000;
  }
}

/* ---------- Store ---------- */

export function buildMockAuditLogs(): AuditLogDetail[] {
  const random = createRandom(20261206);
  const lookup = createLookups();
  const generate = buildGenerator(lookup, random);

  const fixed = [...featuredLogs(lookup), ...submissionLogs(lookup)];
  const inDefaultRange = fixed.filter((l) => l.at >= RANGE_FROM).length;
  const fillerCount = MOCK_AUDIT_DEFAULT_RANGE_TOTAL - inDefaultRange;

  const generated: Timed[] = [
    ...Array.from({ length: Math.max(0, fillerCount) }, () => ({ at: randomWorkTime(random, RANGE_FROM, FEATURED_CUTOFF - 60_000), draft: generate() })),
    ...Array.from({ length: HISTORY_COUNT }, () => ({ at: randomWorkTime(random, HISTORY_FROM, RANGE_FROM), draft: generate() })),
  ];

  // id berurutan dari yang terlama; store diurutkan terbaru lebih dulu
  return [...fixed, ...generated]
    .sort((a, b) => a.at - b.at)
    .map((l, i) => finalize(l.draft, `log-${pad(i + 1, 4)}`, toWibIso(l.at)))
    .reverse();
}

const globalStore = globalThis as typeof globalThis & {
  __nusawisMockAuditLogs?: AuditLogDetail[];
  __nusawisMockAuditClock?: { startedAt: number; last: number };
};

/** Terbaru lebih dulu */
export function getMockAuditStore(): AuditLogDetail[] {
  globalStore.__nusawisMockAuditLogs ??= buildMockAuditLogs();
  return globalStore.__nusawisMockAuditLogs;
}

/**
 * Jam mock: catatan baru jatuh pada "hari ini" dataset (26 Okt 2026) mulai 12.00 WIB,
 * maju sesuai waktu nyata sejak server dev berjalan (maks. 23.59). Dengan begitu
 * catatan baru langsung tampil pada rentang bawaan, bersama data contoh lainnya.
 */
function mockAuditNow() {
  const base = Date.parse(`${MOCK_AUDIT_TODAY}T12:00:00+07:00`);
  const end = Date.parse(`${MOCK_AUDIT_TODAY}T23:59:00+07:00`);
  const clock = (globalStore.__nusawisMockAuditClock ??= { startedAt: Date.now(), last: 0 });
  const now = Math.min(end, Math.max(clock.last, base + (Date.now() - clock.startedAt)));
  clock.last = now;
  return now;
}

/** Tambah catatan baru (satu-satunya operasi tulis; catatan lama tidak pernah diubah). */
export function appendMockAuditLog(draft: AuditLogDraft): AuditLogDetail {
  const store = getMockAuditStore();
  const nextSeq = Math.max(0, ...store.slice(0, 50).map((l) => Number(l.id.replace(/\D/g, "")) || 0)) + 1;
  const entry = finalize(draft, `log-${pad(nextSeq, 4)}`, toWibIso(mockAuditNow()));
  globalStore.__nusawisMockAuditLogs = [entry, ...store];
  return entry;
}
