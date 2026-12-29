/**
 * Helper pemanggilan backend untuk service area Admin, Pengelola, dan Usaha Saya.
 * Path relatif terhadap /api/v1.
 */
import { ApiError, fetcher, type QueryParams } from "./api";
import type { BackendPage } from "@/types/backend";

const API_PREFIX = "/api/v1";
/** Batas per_page backend (MAX_PAGE_SIZE). */
export const BACKEND_MAX_PAGE_SIZE = 50;
/** Permintaan bersamaan saat data harus dikumpulkan dari banyak endpoint. */
const CONCURRENCY = 8;

export const apiGet = <T>(path: string, query?: QueryParams) =>
  fetcher<T>(`${API_PREFIX}${path}`, { cache: "no-store", query });

export const apiSend = <T>(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: unknown) =>
  fetcher<T>(`${API_PREFIX}${path}`, {
    method,
    cache: "no-store",
    body: body === undefined ? undefined : JSON.stringify(body),
  });

/** Unggah satu berkas (multipart). Dipanggil dari browser agar tidak terkena batas ukuran Server Action. */
export function apiUpload<T>(path: string, file: File, fields: Record<string, string | number | undefined> = {}) {
  const body = new FormData();
  body.append("file", file);
  for (const [key, value] of Object.entries(fields)) if (value !== undefined && value !== "") body.append(key, String(value));
  return fetcher<T>(`${API_PREFIX}${path}`, { method: "POST", body });
}

/** null bila backend menjawab 404 (tidak ada / bukan milik akun ini) atau 422 (format id salah). */
export async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 422)) return null;
    throw error;
  }
}

/** Jalankan `task` untuk semua item dengan jumlah bersamaan terbatas; urutan hasil = urutan item. */
export async function mapPool<T, R>(items: T[], task: (item: T) => Promise<R>, limit = CONCURRENCY): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await task(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/**
 * Seluruh baris sebuah daftar berhalaman. Dipakai hanya bila backend tidak punya filter /
 * ringkasan yang dibutuhkan halaman, sehingga penyaringan dilakukan di server frontend.
 */
export async function getAllPages<T>(path: string, query: QueryParams = {}): Promise<T[]> {
  const page = (n: number) => apiGet<BackendPage<T>>(path, { ...query, page: n, per_page: BACKEND_MAX_PAGE_SIZE });
  const first = await page(1);
  const pages = Math.ceil(first.meta.total / BACKEND_MAX_PAGE_SIZE);
  const rest = await mapPool(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => i + 2), page);
  return [first, ...rest].flatMap((p) => p.data);
}

/** Jumlah baris yang cocok, tanpa mengambil datanya. */
export const countRows = async (path: string, query: QueryParams = {}) =>
  (await apiGet<BackendPage<unknown>>(path, { ...query, page: 1, per_page: 1 })).meta.total;

export interface PageSlice<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

/** Satu halaman langsung dari backend; nomor halaman yang kelewat besar dibatasi ke halaman terakhir. */
export async function getPage<T>(path: string, query: QueryParams, page: number, pageSize: number): Promise<PageSlice<T>> {
  const load = (n: number) => apiGet<BackendPage<T>>(path, { ...query, page: n, per_page: pageSize });
  let res = await load(page);
  const totalPages = Math.max(1, Math.ceil(res.meta.total / pageSize));
  if (page > totalPages) res = await load(totalPages);
  return { items: res.data, page: Math.min(page, totalPages), pageSize, totalItems: res.meta.total, totalPages };
}

/** Halaman dari daftar yang sudah lengkap di memori. */
export function slicePage<T>(rows: T[], page: number, pageSize: number): PageSlice<T> {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  return {
    items: rows.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    pageSize,
    totalItems: rows.length,
    totalPages,
  };
}

/**
 * Pesan yang aman ditampilkan. Pesan backend (4xx) sudah berbahasa Indonesia dan dipakai apa adanya,
 * dengan rincian per field bila ada; kegagalan jaringan / 5xx memakai `fallback`.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiError) || error.status >= 500) return fallback;
  const details = [...new Set(Object.values(error.details))];
  return details.length ? details.join(" ") : error.message;
}

/** { id: 3, name } → { id: "3", name }: komponen memakai id berupa string di semua tempat. */
export const toOption = ({ id, name }: { id: number | string; name: string }) => ({ id: String(id), name });
