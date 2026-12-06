/**
 * Pemetaan state halaman Kelola Destinasi <-> query string URL.
 * Fungsi murni (tanpa React) sehingga dipakai bersama oleh halaman (server)
 * dan komponen klien. URL adalah sumber kebenaran filter & paginasi.
 *
 *   ?q=danau&kategori=kuliner&kecamatan=aruna&status=draft&halaman=2&tinjau=dst-018
 */
import type { DestinationListQuery, DestinationStatus, DestinationStatusFilter } from "@/types/admin";

export const DESTINATION_PAGE_SIZE = 10;
const MAX_SEARCH_LENGTH = 100;

export const DESTINATION_PARAMS = {
  search: "q",
  category: "kategori",
  district: "kecamatan",
  status: "status",
  page: "halaman",
  detail: "tinjau",
  /** Diisi Form Destinasi setelah simpan berhasil (dibuat | diubah); dihapus dari URL setelah ditampilkan */
  saved: "disimpan",
  simulate: "simulate",
} as const;

export type DestinationSavedFlag = "dibuat" | "diubah";
const SAVED_FLAGS: DestinationSavedFlag[] = ["dibuat", "diubah"];

/** Slug status di URL (huruf kecil, ramah dibagikan). */
const STATUS_SLUGS: Record<Exclude<DestinationStatusFilter, "ALL">, string> = {
  DRAFT: "draft",
  VERIFIED: "verified",
  PUBLISHED: "published",
  UNPUBLISHED: "belum-terbit",
};

export interface DestinationPageState {
  query: Required<Pick<DestinationListQuery, "status" | "page" | "pageSize">> &
    Pick<DestinationListQuery, "search" | "categoryId" | "districtId">;
  /** id destinasi yang dibuka di panel detail */
  detailId?: string;
  /** Destinasi baru saja disimpan dari Form Destinasi */
  saved?: DestinationSavedFlag;
  /** Simulasi mode mock (empty | error | slow), diteruskan saat navigasi */
  simulate?: string;
}

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export function parseDestinationParams(params: RawParams): DestinationPageState {
  const search = first(params[DESTINATION_PARAMS.search])?.trim().slice(0, MAX_SEARCH_LENGTH) || undefined;
  const statusSlug = first(params[DESTINATION_PARAMS.status]);
  const status =
    (Object.entries(STATUS_SLUGS).find(([, slug]) => slug === statusSlug)?.[0] as DestinationStatusFilter) ?? "ALL";
  const pageNumber = Number.parseInt(first(params[DESTINATION_PARAMS.page]) ?? "", 10);

  return {
    query: {
      search,
      categoryId: first(params[DESTINATION_PARAMS.category]) || undefined,
      districtId: first(params[DESTINATION_PARAMS.district]) || undefined,
      status,
      page: Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber : 1,
      pageSize: DESTINATION_PAGE_SIZE,
    },
    detailId: first(params[DESTINATION_PARAMS.detail]) || undefined,
    saved: SAVED_FLAGS.find((f) => f === first(params[DESTINATION_PARAMS.saved])),
    simulate: first(params[DESTINATION_PARAMS.simulate]) || undefined,
  };
}

/** Bangun query string ("?..." atau "") dari state; nilai bawaan tidak ditulis. */
export function buildDestinationSearch(state: {
  query: DestinationListQuery;
  detailId?: string;
  saved?: DestinationSavedFlag;
  simulate?: string;
}) {
  const { query } = state;
  const sp = new URLSearchParams();
  if (query.search) sp.set(DESTINATION_PARAMS.search, query.search);
  if (query.categoryId) sp.set(DESTINATION_PARAMS.category, query.categoryId);
  if (query.districtId) sp.set(DESTINATION_PARAMS.district, query.districtId);
  if (query.status && query.status !== "ALL") sp.set(DESTINATION_PARAMS.status, STATUS_SLUGS[query.status]);
  if (query.page && query.page > 1) sp.set(DESTINATION_PARAMS.page, String(query.page));
  if (state.detailId) sp.set(DESTINATION_PARAMS.detail, state.detailId);
  if (state.saved) sp.set(DESTINATION_PARAMS.saved, state.saved);
  if (state.simulate) sp.set(DESTINATION_PARAMS.simulate, state.simulate);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

/** Apakah filter selain status/halaman sedang aktif. */
export const hasFieldFilters = (q: DestinationListQuery) => Boolean(q.search || q.categoryId || q.districtId);

/** Kunci identitas filter; berubah → pilihan baris direset. */
export const destinationFilterKey = (q: DestinationListQuery) =>
  [q.search ?? "", q.categoryId ?? "", q.districtId ?? "", q.status ?? "ALL"].join("|");

export function matchesStatusFilter(status: DestinationStatus, filter: DestinationStatusFilter = "ALL") {
  if (filter === "ALL") return true;
  if (filter === "UNPUBLISHED") return status !== "PUBLISHED";
  return status === filter;
}
