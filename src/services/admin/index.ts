/**
 * Service layer area Admin — SATU-SATUNYA tempat yang tahu sumber data.
 *
 * Saat ini memakai data mock. Untuk beralih ke backend:
 *   1. isi NEXT_PUBLIC_API_URL dan set NEXT_PUBLIC_USE_MOCK=false di .env.local
 *   2. sesuaikan path di ADMIN_ENDPOINTS bila berbeda
 * Komponen UI dan halaman tidak perlu diubah.
 */
import { cache } from "react";
import type {
  AdminProfile,
  AdminSummary,
  AdminSummaryQuery,
  BulkStatusUpdateInput,
  BulkStatusUpdateResult,
  DestinationFilterOptions,
  DestinationListItem,
  DestinationListQuery,
  DestinationListResult,
  DestinationStatus,
  DestinationDetail,
  DestinationFormInput,
  DestinationFormOptions,
  DestinationPhoto,
  DuplicateCandidate,
  CategoryUpdateInput,
  CrowdThresholdsInput,
  DistrictUpdateInput,
  FacilityInput,
  MasterData,
  ReferenceOption,
  AccountDetail,
  AccountListItem,
  AccountListQuery,
  AccountListResult,
  AssignableDestination,
  AssignmentOverview,
  BusinessCounts,
  BusinessDecisionInput,
  BusinessDestinationOption,
  BusinessSubmissionDetail,
  BusinessSubmissionItem,
  BusinessSubmissionListItem,
  BusinessSubmissionListResult,
  BusinessSubmissionQuery,
  BusinessSubmissionStatus,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";
import {
  DEFAULT_PERIOD_ID,
  MOCK_ADMIN_PROFILE,
  buildEmptyAdminSummary,
  buildMockAdminSummary,
} from "@/mocks/admin/summary";
import {
  getMockDestinationStore,
  mockEditorFrom,
  setMockDestinationStore,
  toWibIso,
} from "@/mocks/admin/destinations";
import {
  MOCK_CATEGORY_ATTRIBUTES,
  MOCK_PHOTO_RULES,
  MOCK_REGION_BOUNDS,
  MOCK_WEEKDAYS,
  getMockDestinationDetail,
  mockPhotoUrl,
  setMockDestinationDetail,
} from "@/mocks/admin/destination-form";
import { getMockMasterDataStore, setMockMasterDataStore } from "@/mocks/admin/master-data";
import { getMockAccountStore, setMockAccountStore, type AccountRecord } from "@/mocks/admin/accounts";
import {
  getMockSubmissionStore,
  setMockSubmissionStore,
  type BusinessSubmissionRecord,
} from "@/mocks/admin/business-submissions";
import { ACCOUNT_PAGE_SIZE, buildAccountSearch, deactivateGuard, roleChangeGuard } from "@/lib/admin-accounts";
import { DESTINATION_PAGE_SIZE, buildDestinationSearch, matchesStatusFilter } from "@/lib/admin-destinations";
import { BUSINESS_PAGE_SIZE, buildBusinessSearch, matchesBusinessStatus } from "@/lib/admin-business-verification";

export const ADMIN_ENDPOINTS = {
  profile: "/admin/me",
  summary: (periodId?: string) =>
    `/admin/summary${periodId ? `?period=${encodeURIComponent(periodId)}` : ""}`,
  /** Query mengikuti format URL halaman (q, kategori, kecamatan, status, halaman); sesuaikan bila backend berbeda */
  destinations: (query: DestinationListQuery) => `/admin/destinations${buildDestinationSearch({ query })}`,
  destination: (id: string) => `/admin/destinations/${encodeURIComponent(id)}`,
  destinationFilters: "/admin/destinations/filters",
  destinationStatus: "/admin/destinations/status",
  destinationFormOptions: "/admin/destinations/form-options",
  destinationDetail: (id: string) => `/admin/destinations/${encodeURIComponent(id)}/detail`,
  /** POST = buat baru */
  destinationCreate: "/admin/destinations",
  /** PUT = perbarui */
  destinationUpdate: (id: string) => `/admin/destinations/${encodeURIComponent(id)}`,
  destinationDuplicates: (name: string, address: string, excludeId?: string) =>
    `/admin/destinations/duplicates?${new URLSearchParams({ name, address, ...(excludeId ? { exclude: excludeId } : {}) })}`,
  /** GET = seluruh data dasar beserta jumlah pemakaian */
  masterData: "/admin/master-data",
  /** PATCH */
  masterCategory: (id: string) => `/admin/master-data/categories/${encodeURIComponent(id)}`,
  /** PATCH */
  masterDistrict: (id: string) => `/admin/master-data/districts/${encodeURIComponent(id)}`,
  /** POST = tambah */
  masterFacilities: "/admin/master-data/facilities",
  /** PATCH = ubah · DELETE = hapus */
  masterFacility: (id: string) => `/admin/master-data/facilities/${encodeURIComponent(id)}`,
  /** PUT */
  masterThresholds: "/admin/master-data/crowd-thresholds",
  /** Query mengikuti format URL halaman (q, peran, status, halaman) */
  accounts: (query: AccountListQuery) => `/admin/accounts${buildAccountSearch({ query })}`,
  account: (id: string) => `/admin/accounts/${encodeURIComponent(id)}`,
  /** PATCH { role } */
  accountRole: (id: string) => `/admin/accounts/${encodeURIComponent(id)}/role`,
  /** PATCH { isActive } */
  accountStatus: (id: string) => `/admin/accounts/${encodeURIComponent(id)}/status`,
  /** PUT { destinationIds } */
  accountAssignments: (id: string) => `/admin/accounts/${encodeURIComponent(id)}/assignments`,
  assignmentOverview: "/admin/assignments",
  assignableDestinations: "/admin/assignments/destinations",
  /** Query mengikuti format URL halaman (q, destinasi, status, pemilik, halaman) */
  businessSubmissions: (query: BusinessSubmissionQuery) => `/admin/business-submissions${buildBusinessSearch({ query })}`,
  businessSubmission: (id: string) => `/admin/business-submissions/${encodeURIComponent(id)}`,
  /** Destinasi yang memiliki pengajuan (dropdown "Destinasi terkait") */
  businessDestinations: "/admin/business-submissions/destinations",
  /** POST { decision: "APPROVED", checklist } | { decision: "REJECTED", reason } */
  businessDecision: (id: string) => `/admin/business-submissions/${encodeURIComponent(id)}/decision`,
} as const;

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK !== "false" || !process.env.NEXT_PUBLIC_API_URL;

/** Simulasi kondisi untuk mode mock: ?simulate=empty | error | slow */
export type MockSimulation = "empty" | "error" | "slow";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** api.ts melempar error saat diimpor jika env belum ada, jadi diimpor secara lazy. */
async function apiFetch<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const { fetcher } = await import("@/services/api");
  return fetcher<T>(endpoint, { cache: "no-store", ...init });
}

export const getAdminProfile = cache(async (): Promise<AdminProfile> => {
  if (USE_MOCK) return MOCK_ADMIN_PROFILE;
  return apiFetch<AdminProfile>(ADMIN_ENDPOINTS.profile);
});

export async function getAdminSummary(
  query: AdminSummaryQuery = {},
  simulate?: MockSimulation
): Promise<AdminSummary> {
  if (!USE_MOCK) {
    return apiFetch<AdminSummary>(ADMIN_ENDPOINTS.summary(query.periodId));
  }

  await wait(simulate === "slow" ? 2500 : 400);

  if (simulate === "error") {
    throw new Error("Gagal memuat ringkasan (simulasi).");
  }

  const periodId = query.periodId ?? DEFAULT_PERIOD_ID;
  // Periode tidak dikenal → kembali ke periode bawaan
  if (simulate === "empty") return (buildEmptyAdminSummary(periodId) ?? buildEmptyAdminSummary(DEFAULT_PERIOD_ID))!;
  const business = mockSummaryBusinessQueue();
  return (buildMockAdminSummary(periodId, business) ?? buildMockAdminSummary(DEFAULT_PERIOD_ID, business))!;
}

/** Antrean usaha Ringkasan dari store Verifikasi Usaha: jumlah PENDING + dua pengajuan terbaru. */
function mockSummaryBusinessQueue(): { pendingTotal: number; items: BusinessSubmissionItem[] } {
  const pending = mockSubmissionItems()
    .filter((s) => s.status === "PENDING")
    .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
  return {
    pendingTotal: pending.length,
    items: pending.slice(0, 2).map((s) => ({
      id: s.id,
      businessName: s.businessName,
      ownerName: s.owner.name,
      destinationName: s.destination.name,
      submittedAt: s.submittedAt,
      status: s.status,
    })),
  };
}

/* ---------- Kelola Destinasi ---------- */

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const toOption = ({ id, name }: ReferenceOption): ReferenceOption => ({ id, name });

const STATUS_KEYS: DestinationStatus[] = ["DRAFT", "VERIFIED", "PUBLISHED"];

export async function getDestinations(
  query: DestinationListQuery = {},
  simulate?: MockSimulation
): Promise<DestinationListResult> {
  if (!USE_MOCK) {
    return apiFetch<DestinationListResult>(ADMIN_ENDPOINTS.destinations(query));
  }

  await wait(simulate === "slow" ? 2500 : 350);
  if (simulate === "error") throw new Error("Gagal memuat daftar destinasi (simulasi).");

  const all = simulate === "empty" ? [] : getMockDestinationStore();
  const term = query.search ? normalize(query.search) : "";

  // Filter non-status dulu agar hitungan per status tetap informatif
  const scoped = all.filter(
    (d) =>
      (!term || normalize(`${d.name} ${d.address}`).includes(term)) &&
      (!query.categoryId || d.category.id === query.categoryId) &&
      (!query.districtId || d.district.id === query.districtId)
  );

  const statusCounts = { ALL: scoped.length, DRAFT: 0, VERIFIED: 0, PUBLISHED: 0 };
  scoped.forEach((d) => statusCounts[d.status]++);

  const filtered = scoped
    .filter((d) => matchesStatusFilter(d.status, query.status))
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  const pageSize = query.pageSize ?? DESTINATION_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(Math.max(1, query.page ?? 1), totalPages);

  return {
    items: filtered.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    totalItems: filtered.length,
    totalPages,
    statusCounts,
    scopeTotal: all.length,
  };
}

export async function getDestinationFilterOptions(): Promise<DestinationFilterOptions> {
  if (!USE_MOCK) return apiFetch<DestinationFilterOptions>(ADMIN_ENDPOINTS.destinationFilters);
  const master = getMockMasterDataStore();
  return { categories: master.categories.map(toOption), districts: master.districts.map(toOption) };
}

export async function getDestinationById(id: string): Promise<DestinationListItem | null> {
  if (!USE_MOCK) {
    try {
      return await apiFetch<DestinationListItem>(ADMIN_ENDPOINTS.destination(id));
    } catch {
      return null;
    }
  }
  return getMockDestinationStore().find((d) => d.id === id) ?? null;
}

/** Ubah status satu atau beberapa destinasi. Dipanggil dari Server Action. */
export async function updateDestinationStatuses(input: BulkStatusUpdateInput): Promise<BulkStatusUpdateResult> {
  if (!USE_MOCK) {
    return apiFetch<BulkStatusUpdateResult>(ADMIN_ENDPOINTS.destinationStatus, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  }

  await wait(500);
  if (!STATUS_KEYS.includes(input.status)) throw new Error("Status tidak dikenal.");

  const ids = new Set(input.ids);
  const editor = mockEditorFrom(await getAdminProfile());
  const now = toWibIso(Date.now());
  const updatedIds: string[] = [];

  const next = getMockDestinationStore().map((d) => {
    if (!ids.has(d.id) || d.status === input.status) return d;
    updatedIds.push(d.id);
    return { ...d, status: input.status, updatedAt: now, updatedBy: editor };
  });
  setMockDestinationStore(next);

  const updated = new Set(updatedIds);
  return { updatedIds, skippedIds: input.ids.filter((id) => !updated.has(id)) };
}

/* ---------- Form Destinasi ---------- */

/**
 * Opsi Form Destinasi. Fasilitas nonaktif tidak ditawarkan, KECUALI yang sudah
 * dipakai destinasi yang sedang diubah (`editId`) agar datanya tidak hilang.
 */
export async function getDestinationFormOptions(
  simulate?: MockSimulation,
  editId?: string
): Promise<DestinationFormOptions> {
  if (!USE_MOCK) {
    const query = editId ? `?${new URLSearchParams({ destination: editId })}` : "";
    return apiFetch<DestinationFormOptions>(`${ADMIN_ENDPOINTS.destinationFormOptions}${query}`);
  }

  await wait(simulate === "slow" ? 2500 : 250);
  if (simulate === "error") throw new Error("Gagal memuat data referensi form (simulasi).");

  const master = getMockMasterDataStore();
  const editing = editId ? getMockDestinationStore().find((d) => d.id === editId) : undefined;
  const kept = new Set(editing ? getMockDestinationDetail(editing).facilityIds : []);

  return {
    categories: master.categories.map(toOption),
    districts: master.districts.map((d) => ({ id: d.id, name: d.name, center: d.center })),
    facilities: master.facilities.filter((f) => f.active || kept.has(f.id)).map(toOption),
    weekdays: MOCK_WEEKDAYS,
    categoryAttributes: MOCK_CATEGORY_ATTRIBUTES,
    regionBounds: MOCK_REGION_BOUNDS,
    photoRules: MOCK_PHOTO_RULES,
  };
}

/** Detail lengkap untuk mode ubah; null bila id tidak ditemukan. */
export async function getDestinationDetail(id: string): Promise<DestinationDetail | null> {
  if (!USE_MOCK) {
    try {
      return await apiFetch<DestinationDetail>(ADMIN_ENDPOINTS.destinationDetail(id));
    } catch {
      return null;
    }
  }
  await wait(250);
  const item = getMockDestinationStore().find((d) => d.id === id);
  return item ? getMockDestinationDetail(item) : null;
}

/** Destinasi lain dengan nama atau alamat yang sama (abaikan huruf besar/aksen/spasi ganda). */
export async function findDuplicateDestinations(input: {
  name: string;
  address: string;
  excludeId?: string;
}): Promise<DuplicateCandidate[]> {
  if (!USE_MOCK) {
    return apiFetch<DuplicateCandidate[]>(ADMIN_ENDPOINTS.destinationDuplicates(input.name, input.address, input.excludeId));
  }
  const key = (text: string) => normalize(text).replace(/[^a-z0-9]+/g, " ").trim();
  const name = key(input.name);
  const address = key(input.address);

  return getMockDestinationStore()
    .filter((d) => d.id !== input.excludeId && ((name && key(d.name) === name) || (address && key(d.address) === address)))
    .slice(0, 5)
    .map((d) => ({ id: d.id, name: d.name, address: d.address, district: d.district.name, status: d.status }));
}

/**
 * Buat (tanpa id) atau perbarui destinasi. Input dianggap SUDAH divalidasi.
 * Melempar error bila id tidak ditemukan (pesan diawali "NOT_FOUND").
 *
 * Catatan foto: mode mock hanya menyimpan metadata. Saat backend siap, unggah
 * berkas baru lewat endpoint unggah terpisah (atau naikkan serverActions.bodySizeLimit)
 * lalu kirim id hasil unggahan di payload ini.
 */
export async function saveDestination(
  input: DestinationFormInput,
  id?: string
): Promise<{ id: string; mode: "created" | "updated" }> {
  if (!USE_MOCK) {
    const saved = await apiFetch<{ id: string }>(id ? ADMIN_ENDPOINTS.destinationUpdate(id) : ADMIN_ENDPOINTS.destinationCreate, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(input),
    });
    return { id: saved.id, mode: id ? "updated" : "created" };
  }

  await wait(700);

  const store = getMockDestinationStore();
  const existing = id ? store.find((d) => d.id === id) : undefined;
  if (id && !existing) throw new Error("NOT_FOUND: Destinasi tidak ditemukan atau sudah dihapus.");

  const previousPhotos = existing ? getMockDestinationDetail(existing).photos : [];
  const master = getMockMasterDataStore();
  const category = toOption(master.categories.find((c) => c.id === input.categoryId)!);
  const district = toOption(master.districts.find((d) => d.id === input.districtId)!);
  const newId =
    existing?.id ??
    `dst-${String(Math.max(0, ...store.map((d) => Number(d.id.replace(/\D/g, "")) || 0)) + 1).padStart(3, "0")}`;

  const photos: DestinationPhoto[] = input.photos.map((p, i) => {
    const kept = p.id ? previousPhotos.find((old) => old.id === p.id) : undefined;
    return kept
      ? { ...kept, isCover: p.isCover }
      : {
          id: `${newId}-foto-${Date.now().toString(36)}-${i}`,
          url: mockPhotoUrl(input.name, i),
          fileName: p.fileName,
          sizeBytes: p.sizeBytes,
          isCover: p.isCover,
        };
  });

  const listItem: DestinationListItem = {
    id: newId,
    name: input.name,
    address: input.address,
    category,
    district,
    status: input.status,
    updatedAt: toWibIso(Date.now()),
    updatedBy: mockEditorFrom(await getAdminProfile()),
  };

  setMockDestinationDetail({
    ...listItem,
    description: input.description,
    location: input.location,
    price: input.price,
    operatingDays: input.operatingDays,
    hours: input.hours,
    capacity: input.capacity,
    facilityIds: input.facilityIds,
    attributes: input.attributes,
    photos,
  });
  setMockDestinationStore(existing ? store.map((d) => (d.id === newId ? listItem : d)) : [listItem, ...store]);

  return { id: newId, mode: existing ? "updated" : "created" };
}

/* ---------- Kelola Kategori & Data Dasar ---------- */

/** Jumlah fasilitas yang dipakai seluruh destinasi (mode mock). */
function mockFacilityUsage() {
  const usage = new Map<string, number>();
  for (const d of getMockDestinationStore()) {
    for (const id of getMockDestinationDetail(d).facilityIds) usage.set(id, (usage.get(id) ?? 0) + 1);
  }
  return usage;
}

/** Seluruh data dasar beserta jumlah pemakaiannya (dihitung dari store destinasi). */
export async function getMasterData(simulate?: MockSimulation): Promise<MasterData> {
  if (!USE_MOCK) return apiFetch<MasterData>(ADMIN_ENDPOINTS.masterData);

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat data dasar (simulasi).");

  const master = getMockMasterDataStore();
  const base = { thresholds: master.thresholds, regionBounds: MOCK_REGION_BOUNDS };
  if (simulate === "empty") return { ...base, categories: [], districts: [], facilities: [], totalDestinations: 0 };

  const destinations = getMockDestinationStore();
  const countBy = (key: (d: DestinationListItem) => string) => {
    const counts = new Map<string, number>();
    destinations.forEach((d) => counts.set(key(d), (counts.get(key(d)) ?? 0) + 1));
    return counts;
  };
  const byCategory = countBy((d) => d.category.id);
  const byDistrict = countBy((d) => d.district.id);
  const byFacility = mockFacilityUsage();

  return {
    ...base,
    totalDestinations: destinations.length,
    categories: master.categories.map((c) => ({
      ...c,
      usageCount: byCategory.get(c.id) ?? 0,
      attributeLabels: (MOCK_CATEGORY_ATTRIBUTES[c.id] ?? []).map((f) => f.label),
    })),
    districts: master.districts.map((d) => ({ ...d, usageCount: byDistrict.get(d.id) ?? 0 })),
    facilities: master.facilities.map((f) => ({ ...f, usageCount: byFacility.get(f.id) ?? 0 })),
  };
}

/*
 * Mutasi data dasar. Input dianggap SUDAH divalidasi oleh Server Action.
 * Kegagalan dilempar sebagai Error dengan awalan kode: "NOT_FOUND:" atau "IN_USE:".
 */

const mockAudit = async () => ({ updatedAt: toWibIso(Date.now()), updatedBy: mockEditorFrom(await getAdminProfile()) });

const sendJson = (endpoint: string, method: string, body?: unknown) =>
  apiFetch<unknown>(endpoint, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });

export async function updateCategory(id: string, input: CategoryUpdateInput): Promise<void> {
  if (!USE_MOCK) return void (await sendJson(ADMIN_ENDPOINTS.masterCategory(id), "PATCH", input));

  await wait(500);
  const { categories } = getMockMasterDataStore();
  if (!categories.some((c) => c.id === id)) throw new Error("NOT_FOUND: Kategori tidak ditemukan.");
  const audit = await mockAudit();
  setMockMasterDataStore({
    categories: categories.map((c) => (c.id === id ? { ...c, description: input.description, ...audit } : c)),
  });
}

/** Ubah nama/titik tengah kecamatan; nama baru ikut diterapkan ke destinasi di kecamatan itu. */
export async function updateDistrict(id: string, input: DistrictUpdateInput): Promise<void> {
  if (!USE_MOCK) return void (await sendJson(ADMIN_ENDPOINTS.masterDistrict(id), "PATCH", input));

  await wait(500);
  const { districts } = getMockMasterDataStore();
  const current = districts.find((d) => d.id === id);
  if (!current) throw new Error("NOT_FOUND: Kecamatan tidak ditemukan.");

  const audit = await mockAudit();
  setMockMasterDataStore({
    districts: districts.map((d) => (d.id === id ? { ...d, name: input.name, center: input.center, ...audit } : d)),
  });

  if (current.name !== input.name) {
    setMockDestinationStore(
      getMockDestinationStore().map((d) =>
        d.district.id === id
          ? {
              ...d,
              district: { id, name: input.name },
              address: d.address.replace(`Kec. ${current.name}`, `Kec. ${input.name}`),
            }
          : d
      )
    );
  }
}

/** Tambah fasilitas; mengembalikan id baru (slug dari nama). */
export async function createFacility(input: FacilityInput): Promise<{ id: string }> {
  if (!USE_MOCK) return apiFetch<{ id: string }>(ADMIN_ENDPOINTS.masterFacilities, { method: "POST", body: JSON.stringify(input) });

  await wait(500);
  const { facilities } = getMockMasterDataStore();
  const base = normalize(input.name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "fasilitas";
  let id = base;
  for (let n = 2; facilities.some((f) => f.id === id); n++) id = `${base}-${n}`;

  setMockMasterDataStore({ facilities: [...facilities, { id, ...input, ...(await mockAudit()) }] });
  return { id };
}

export async function updateFacility(id: string, input: FacilityInput): Promise<void> {
  if (!USE_MOCK) return void (await sendJson(ADMIN_ENDPOINTS.masterFacility(id), "PATCH", input));

  await wait(500);
  const { facilities } = getMockMasterDataStore();
  if (!facilities.some((f) => f.id === id)) throw new Error("NOT_FOUND: Fasilitas tidak ditemukan atau sudah dihapus.");
  const audit = await mockAudit();
  setMockMasterDataStore({ facilities: facilities.map((f) => (f.id === id ? { ...f, ...input, ...audit } : f)) });
}

/** Hapus fasilitas yang tidak dipakai destinasi mana pun. */
export async function deleteFacility(id: string): Promise<void> {
  if (!USE_MOCK) return void (await sendJson(ADMIN_ENDPOINTS.masterFacility(id), "DELETE"));

  await wait(500);
  const { facilities } = getMockMasterDataStore();
  if (!facilities.some((f) => f.id === id)) throw new Error("NOT_FOUND: Fasilitas tidak ditemukan atau sudah dihapus.");
  const used = mockFacilityUsage().get(id) ?? 0;
  if (used > 0) throw new Error(`IN_USE: Fasilitas masih dipakai ${used} destinasi. Nonaktifkan saja agar tidak bisa dipilih lagi.`);
  setMockMasterDataStore({ facilities: facilities.filter((f) => f.id !== id) });
}

export async function updateCrowdThresholds(input: CrowdThresholdsInput): Promise<void> {
  if (!USE_MOCK) return void (await sendJson(ADMIN_ENDPOINTS.masterThresholds, "PUT", input));

  await wait(500);
  setMockMasterDataStore({ thresholds: { ...input, ...(await mockAudit()) } });
}

/* ---------- Kelola Akun & Peran ---------- */

/** id → nama destinasi (dari store destinasi, agar nama selalu terbaru) */
function mockDestinationNames() {
  return new Map(getMockDestinationStore().map((d) => [d.id, d.name]));
}

const NO_BUSINESS: BusinessCounts = { approved: 0, pending: 0, rejected: 0 };
const COUNT_KEY = { APPROVED: "approved", PENDING: "pending", REJECTED: "rejected" } as const;

/** id pemilik → jumlah pengajuan per status (dari store Verifikasi Usaha) */
function mockBusinessCountsByOwner() {
  const counts = new Map<string, BusinessCounts>();
  for (const s of getMockSubmissionStore()) {
    const current = counts.get(s.ownerId) ?? { ...NO_BUSINESS };
    current[COUNT_KEY[s.status]]++;
    counts.set(s.ownerId, current);
  }
  return counts;
}

function toAccountItem(
  record: AccountRecord,
  names: Map<string, string>,
  currentUserId: string,
  businessCounts: Map<string, BusinessCounts>
): AccountListItem {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    isActive: record.isActive,
    assignments:
      record.role === "PENGELOLA"
        ? record.assignmentIds.filter((id) => names.has(id)).map((id) => ({ id, name: names.get(id)! }))
        : [],
    businesses: businessCounts.get(record.id) ?? NO_BUSINESS,
    isCurrentUser: record.id === currentUserId,
    createdAt: record.createdAt,
    lastActiveAt: record.lastActiveAt,
  };
}

const countActiveAdmins = (accounts: AccountRecord[]) => accounts.filter((a) => a.role === "ADMIN" && a.isActive).length;

export async function getAccounts(query: AccountListQuery = {}, simulate?: MockSimulation): Promise<AccountListResult> {
  if (!USE_MOCK) return apiFetch<AccountListResult>(ADMIN_ENDPOINTS.accounts(query));

  await wait(simulate === "slow" ? 2500 : 350);
  if (simulate === "error") throw new Error("Gagal memuat daftar akun (simulasi).");

  const all = simulate === "empty" ? [] : getMockAccountStore();
  const term = query.search ? normalize(query.search) : "";
  const filtered = all.filter(
    (a) =>
      (!term || normalize(`${a.name} ${a.email}`).includes(term)) &&
      (!query.role || a.role === query.role) &&
      (!query.status || a.isActive === (query.status === "ACTIVE"))
  );

  const pageSize = query.pageSize ?? ACCOUNT_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(Math.max(1, query.page ?? 1), totalPages);
  const names = mockDestinationNames();
  const { id: currentUserId } = await getAdminProfile();
  const businessCounts = mockBusinessCountsByOwner();

  return {
    items: filtered
      .slice((page - 1) * pageSize, page * pageSize)
      .map((a) => toAccountItem(a, names, currentUserId, businessCounts)),
    page,
    pageSize,
    totalItems: filtered.length,
    totalPages,
    scopeTotal: all.length,
    activeAdminCount: countActiveAdmins(getMockAccountStore()),
  };
}

/** Detail akun untuk panel "Lihat akun"; null bila tidak ditemukan. */
export async function getAccountDetail(id: string): Promise<AccountDetail | null> {
  if (!USE_MOCK) {
    try {
      return await apiFetch<AccountDetail>(ADMIN_ENDPOINTS.account(id));
    } catch {
      return null;
    }
  }
  const record = getMockAccountStore().find((a) => a.id === id);
  if (!record) return null;
  const names = mockDestinationNames();
  const { id: currentUserId } = await getAdminProfile();
  const businessList = mockSubmissionItems()
    .filter((s) => s.owner.id === id)
    .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt))
    .map((s) => ({
      id: s.id,
      name: s.businessName,
      destinationName: s.destination.name,
      status: s.status,
      submittedAt: s.submittedAt,
    }));
  return { ...toAccountItem(record, names, currentUserId, mockBusinessCountsByOwner()), businessList };
}

/** Relasi pengelola → destinasi, termasuk destinasi yang dikelola beberapa pengelola. */
export async function getAssignmentOverview(simulate?: MockSimulation): Promise<AssignmentOverview> {
  if (!USE_MOCK) return apiFetch<AssignmentOverview>(ADMIN_ENDPOINTS.assignmentOverview);
  if (simulate === "empty") return { relations: [], shared: [] };

  const names = mockDestinationNames();
  const managers = getMockAccountStore().filter((a) => a.role === "PENGELOLA" && a.assignmentIds.length > 0);
  const relations = managers.map((m) => ({
    manager: { id: m.id, name: m.name, isActive: m.isActive },
    destinations: m.assignmentIds.filter((id) => names.has(id)).map((id) => ({ id, name: names.get(id)! })),
  }));

  const byDestination = new Map<string, string[]>();
  managers
    .filter((m) => m.isActive)
    .forEach((m) => m.assignmentIds.forEach((id) => byDestination.set(id, [...(byDestination.get(id) ?? []), m.name])));
  const shared = [...byDestination]
    .filter(([id, list]) => list.length > 1 && names.has(id))
    .map(([id, list]) => ({ destination: { id, name: names.get(id)! }, managers: list }));

  return { relations, shared };
}

/** Semua destinasi untuk pemilih "Tugaskan Destinasi" beserta pengelolanya. */
export async function getAssignableDestinations(): Promise<AssignableDestination[]> {
  if (!USE_MOCK) return apiFetch<AssignableDestination[]>(ADMIN_ENDPOINTS.assignableDestinations);

  const managersOf = new Map<string, { id: string; name: string }[]>();
  getMockAccountStore()
    .filter((a) => a.role === "PENGELOLA")
    .forEach((m) =>
      m.assignmentIds.forEach((id) => managersOf.set(id, [...(managersOf.get(id) ?? []), { id: m.id, name: m.name }]))
    );
  return getMockDestinationStore()
    .map((d) => ({ id: d.id, name: d.name, district: d.district.name, status: d.status, managers: managersOf.get(d.id) ?? [] }))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

/*
 * Mutasi akun. Server Action sudah memvalidasi; service mengecek ulang aturan
 * (akun sendiri, ADMIN aktif terakhir) agar aman dari perubahan bersamaan.
 * Kegagalan dilempar dengan awalan: "NOT_FOUND:", "SELF:", "LAST_ADMIN:", "VALIDATION:".
 */

function findAccountOrThrow(id: string) {
  const store = getMockAccountStore();
  const record = store.find((a) => a.id === id);
  if (!record) throw new Error("NOT_FOUND: Akun tidak ditemukan.");
  return { store, record };
}

const guardPrefix = { self: "SELF", last_admin: "LAST_ADMIN" } as const;

/** Ubah peran; keluar dari PENGELOLA melepas semua penugasan. Mengembalikan destinasi yang dilepas. */
export async function updateAccountRole(id: string, role: UserRole): Promise<{ removed: ReferenceOption[] }> {
  if (!USE_MOCK) {
    return apiFetch<{ removed: ReferenceOption[] }>(ADMIN_ENDPOINTS.accountRole(id), {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
  }

  await wait(500);
  const { store, record } = findAccountOrThrow(id);
  const { id: currentUserId } = await getAdminProfile();
  const guard = roleChangeGuard({ ...record, isCurrentUser: id === currentUserId }, role, countActiveAdmins(store));
  if (guard) throw new Error(`${guardPrefix[guard.reason]}: ${guard.message}`);

  const names = mockDestinationNames();
  const removed =
    record.role === "PENGELOLA" && role !== "PENGELOLA"
      ? record.assignmentIds.filter((d) => names.has(d)).map((d) => ({ id: d, name: names.get(d)! }))
      : [];
  setMockAccountStore(
    store.map((a) =>
      a.id === id ? { ...a, role, assignmentIds: role === "PENGELOLA" ? a.assignmentIds : [] } : a
    )
  );
  return { removed };
}

export async function updateAccountStatus(id: string, isActive: boolean): Promise<void> {
  if (!USE_MOCK) {
    await apiFetch<unknown>(ADMIN_ENDPOINTS.accountStatus(id), { method: "PATCH", body: JSON.stringify({ isActive }) });
    return;
  }

  await wait(450);
  const { store, record } = findAccountOrThrow(id);
  if (!isActive) {
    const { id: currentUserId } = await getAdminProfile();
    const guard = deactivateGuard({ ...record, isCurrentUser: id === currentUserId }, countActiveAdmins(store));
    if (guard) throw new Error(`${guardPrefix[guard.reason]}: ${guard.message}`);
  }
  setMockAccountStore(store.map((a) => (a.id === id ? { ...a, isActive } : a)));
}

/** Ganti seluruh penugasan destinasi seorang PENGELOLA. */
export async function updateAccountAssignments(id: string, destinationIds: string[]): Promise<void> {
  if (!USE_MOCK) {
    await apiFetch<unknown>(ADMIN_ENDPOINTS.accountAssignments(id), {
      method: "PUT",
      body: JSON.stringify({ destinationIds }),
    });
    return;
  }

  await wait(500);
  const { store, record } = findAccountOrThrow(id);
  if (record.role !== "PENGELOLA") throw new Error("VALIDATION: Hanya PENGELOLA yang dapat ditugaskan ke destinasi.");
  const names = mockDestinationNames();
  if (!destinationIds.every((d) => names.has(d))) throw new Error("VALIDATION: Ada destinasi yang tidak ditemukan.");
  setMockAccountStore(store.map((a) => (a.id === id ? { ...a, assignmentIds: [...destinationIds].sort() } : a)));
}

/* ---------- Verifikasi Usaha ---------- */

/** Pemilik & destinasi dibaca dari store masing-masing agar nama selalu terbaru. */
function mockSubmissionLookups() {
  return {
    owners: new Map(getMockAccountStore().map((a) => [a.id, a])),
    destinations: new Map(getMockDestinationStore().map((d) => [d.id, d])),
    categories: new Map(getMockMasterDataStore().categories.map((c) => [c.id, c.name])),
  };
}

type SubmissionLookups = ReturnType<typeof mockSubmissionLookups>;

function toSubmissionItem(record: BusinessSubmissionRecord, lookups: SubmissionLookups): BusinessSubmissionListItem {
  return {
    id: record.id,
    businessName: record.businessName,
    category: { id: record.categoryId, name: lookups.categories.get(record.categoryId) ?? record.categoryId },
    owner: { id: record.ownerId, name: lookups.owners.get(record.ownerId)?.name ?? "Akun dihapus" },
    destination: { id: record.destinationId, name: lookups.destinations.get(record.destinationId)?.name ?? "Destinasi dihapus" },
    submittedAt: record.submittedAt,
    status: record.status,
    decidedAt: record.decision?.decidedAt,
  };
}

function mockSubmissionItems(): BusinessSubmissionListItem[] {
  const lookups = mockSubmissionLookups();
  return getMockSubmissionStore().map((r) => toSubmissionItem(r, lookups));
}

/** Aktivitas terakhir: waktu diputus, atau waktu diajukan selama PENDING */
const lastActivity = (s: BusinessSubmissionListItem) => Date.parse(s.decidedAt ?? s.submittedAt);

/**
 * Daftar pengajuan usaha (urut aktivitas terbaru). Hitungan per status dihitung
 * setelah filter pencarian/destinasi/pemilik agar penghitung tetap informatif.
 */
export async function getBusinessSubmissions(
  query: BusinessSubmissionQuery = {},
  simulate?: MockSimulation
): Promise<BusinessSubmissionListResult> {
  if (!USE_MOCK) return apiFetch<BusinessSubmissionListResult>(ADMIN_ENDPOINTS.businessSubmissions(query));

  await wait(simulate === "slow" ? 2500 : 350);
  if (simulate === "error") throw new Error("Gagal memuat pengajuan usaha (simulasi).");

  const all = simulate === "empty" ? [] : mockSubmissionItems();
  const term = query.search ? normalize(query.search) : "";
  const scoped = all.filter(
    (s) =>
      (!term || normalize(`${s.businessName} ${s.owner.name}`).includes(term)) &&
      (!query.destinationId || s.destination.id === query.destinationId) &&
      (!query.ownerId || s.owner.id === query.ownerId)
  );

  const statusCounts: BusinessSubmissionListResult["statusCounts"] = { ALL: scoped.length, PENDING: 0, APPROVED: 0, REJECTED: 0 };
  scoped.forEach((s) => statusCounts[s.status]++);

  const filtered = scoped
    .filter((s) => matchesBusinessStatus(s.status, query.status))
    .sort((a, b) => lastActivity(b) - lastActivity(a));

  const pageSize = query.pageSize ?? BUSINESS_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(Math.max(1, query.page ?? 1), totalPages);
  const owner = query.ownerId ? getMockAccountStore().find((a) => a.id === query.ownerId) : undefined;

  return {
    items: filtered.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    totalItems: filtered.length,
    totalPages,
    statusCounts,
    scopeTotal: all.length,
    owner: owner ? { id: owner.id, name: owner.name } : undefined,
  };
}

/** Destinasi yang memiliki pengajuan, urut nama, beserta jumlah pengajuannya. */
export async function getBusinessDestinationOptions(): Promise<BusinessDestinationOption[]> {
  if (!USE_MOCK) return apiFetch<BusinessDestinationOption[]>(ADMIN_ENDPOINTS.businessDestinations);

  const counts = new Map<string, number>();
  getMockSubmissionStore().forEach((s) => counts.set(s.destinationId, (counts.get(s.destinationId) ?? 0) + 1));
  return getMockDestinationStore()
    .filter((d) => counts.has(d.id))
    .map((d) => ({ id: d.id, name: d.name, submissionCount: counts.get(d.id)! }))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

/** Detail untuk panel tinjau; null bila id tidak ditemukan. */
export async function getBusinessSubmissionDetail(id: string): Promise<BusinessSubmissionDetail | null> {
  if (!USE_MOCK) {
    try {
      return await apiFetch<BusinessSubmissionDetail>(ADMIN_ENDPOINTS.businessSubmission(id));
    } catch {
      return null;
    }
  }

  await wait(250);
  const record = getMockSubmissionStore().find((s) => s.id === id);
  if (!record) return null;

  const lookups = mockSubmissionLookups();
  const item = toSubmissionItem(record, lookups);
  const owner = lookups.owners.get(record.ownerId);
  const destination = lookups.destinations.get(record.destinationId);

  return {
    ...item,
    description: record.description,
    address: record.address,
    phone: record.phone,
    photos: record.photos,
    owner: {
      ...item.owner,
      email: owner?.email ?? "-",
      isActive: owner?.isActive ?? false,
      joinedAt: owner?.createdAt ?? record.submittedAt,
      identityNumber: record.identityNumber,
      approvedCount: mockBusinessCountsByOwner().get(record.ownerId)?.approved ?? 0,
    },
    destination: {
      ...item.destination,
      address: destination?.address ?? "-",
      district: destination?.district.name ?? "-",
      status: destination?.status ?? "DRAFT",
    },
    decision: record.decision,
  };
}

/**
 * Setujui atau tolak pengajuan PENDING. Input dianggap SUDAH divalidasi Server Action.
 * Pengajuan yang sudah diputus bersifat hanya-baca.
 * Kegagalan dilempar dengan awalan: "NOT_FOUND:" atau "CONFLICT:".
 */
export async function decideBusinessSubmission(
  id: string,
  input: BusinessDecisionInput
): Promise<{ status: Exclude<BusinessSubmissionStatus, "PENDING">; ownerId: string }> {
  if (!USE_MOCK) {
    return apiFetch<{ status: Exclude<BusinessSubmissionStatus, "PENDING">; ownerId: string }>(
      ADMIN_ENDPOINTS.businessDecision(id),
      { method: "POST", body: JSON.stringify(input) }
    );
  }

  await wait(600);
  const store = getMockSubmissionStore();
  const record = store.find((s) => s.id === id);
  if (!record) throw new Error("NOT_FOUND: Pengajuan tidak ditemukan atau sudah dihapus.");
  if (record.status !== "PENDING") {
    throw new Error("CONFLICT: Pengajuan ini sudah diputus sebelumnya. Muat ulang untuk melihat keputusan terbaru.");
  }

  const decidedBy = mockEditorFrom(await getAdminProfile());
  const decision =
    input.decision === "APPROVED"
      ? { status: "APPROVED" as const, decidedAt: toWibIso(Date.now()), decidedBy }
      : { status: "REJECTED" as const, decidedAt: toWibIso(Date.now()), decidedBy, reason: input.reason };

  setMockSubmissionStore(store.map((s) => (s.id === id ? { ...s, status: decision.status, decision } : s)));
  return { status: decision.status, ownerId: record.ownerId };
}
