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
} from "@/types/admin";
import {
  DEFAULT_PERIOD_ID,
  MOCK_ADMIN_PROFILE,
  buildEmptyAdminSummary,
  buildMockAdminSummary,
} from "@/mocks/admin/summary";
import {
  MOCK_CATEGORIES,
  MOCK_DISTRICTS,
  getMockDestinationStore,
  mockEditorFrom,
  setMockDestinationStore,
  toWibIso,
} from "@/mocks/admin/destinations";
import { DESTINATION_PAGE_SIZE, buildDestinationSearch, matchesStatusFilter } from "@/lib/admin-destinations";

export const ADMIN_ENDPOINTS = {
  profile: "/admin/me",
  summary: (periodId?: string) =>
    `/admin/summary${periodId ? `?period=${encodeURIComponent(periodId)}` : ""}`,
  /** Query mengikuti format URL halaman (q, kategori, kecamatan, status, halaman); sesuaikan bila backend berbeda */
  destinations: (query: DestinationListQuery) => `/admin/destinations${buildDestinationSearch({ query })}`,
  destination: (id: string) => `/admin/destinations/${encodeURIComponent(id)}`,
  destinationFilters: "/admin/destinations/filters",
  destinationStatus: "/admin/destinations/status",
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
  const build = simulate === "empty" ? buildEmptyAdminSummary : buildMockAdminSummary;
  // Periode tidak dikenal → kembali ke periode bawaan
  return (build(periodId) ?? build(DEFAULT_PERIOD_ID))!;
}

/* ---------- Kelola Destinasi ---------- */

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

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
  return { categories: MOCK_CATEGORIES, districts: MOCK_DISTRICTS };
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
