/**
 * Logika murni Kelola Akun & Peran: parameter URL, label, dan aturan perubahan
 * sensitif (dipakai klien DAN Server Action). Tidak bergantung pada React / sumber data.
 */
import { validateAccountName, validateNewPassword } from "@/lib/account";
import type {
  AccountCreateInput,
  AccountListItem,
  AccountListQuery,
  AccountStatusFilter,
  BusinessCounts,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";
import { isUuid } from "@/utils/uuid";

/* ---------- URL ---------- */

export const ACCOUNT_PARAMS = {
  search: "q",
  role: "peran",
  status: "status",
  page: "halaman",
  /** Buka panel "Lihat akun" */
  view: "lihat",
  /** Buka panel "Tugaskan Destinasi" */
  assign: "tugaskan",
} as const;

export const ACCOUNT_PAGE_SIZE = 6;
const MAX_SEARCH_LENGTH = 100;

/** Urutan dropdown peran pada desain */
export const ACCOUNT_ROLES: UserRole[] = ["USER", "PENGELOLA", "ADMIN"];

const STATUS_SLUGS: Record<AccountStatusFilter, string> = { ACTIVE: "aktif", INACTIVE: "nonaktif" };
export const ACCOUNT_STATUS_LABEL: Record<AccountStatusFilter, string> = { ACTIVE: "Aktif", INACTIVE: "Nonaktif" };

export interface AccountPageState {
  query: Required<Pick<AccountListQuery, "page" | "pageSize">> & Pick<AccountListQuery, "search" | "role" | "status">;
  viewId?: string;
  assignId?: string;
}

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const roleFromSlug = (slug?: string) => ACCOUNT_ROLES.find((r) => r.toLowerCase() === slug?.toLowerCase());

export function parseAccountParams(params: RawParams): AccountPageState {
  const page = Number.parseInt(first(params[ACCOUNT_PARAMS.page]) ?? "", 10);
  const statusSlug = first(params[ACCOUNT_PARAMS.status]);
  const id = (key: string) => first(params[key])?.trim().slice(0, 64) || undefined;
  return {
    query: {
      search: first(params[ACCOUNT_PARAMS.search])?.trim().slice(0, MAX_SEARCH_LENGTH) || undefined,
      role: roleFromSlug(first(params[ACCOUNT_PARAMS.role])),
      status: (Object.keys(STATUS_SLUGS) as AccountStatusFilter[]).find((s) => STATUS_SLUGS[s] === statusSlug),
      page: Number.isFinite(page) && page > 0 ? page : 1,
      pageSize: ACCOUNT_PAGE_SIZE,
    },
    viewId: id(ACCOUNT_PARAMS.view),
    assignId: id(ACCOUNT_PARAMS.assign),
  };
}

/** Query string ("?..." atau ""); nilai bawaan tidak ditulis. */
export function buildAccountSearch(state: {
  query: AccountListQuery;
  viewId?: string;
  assignId?: string;
}) {
  const { query } = state;
  const sp = new URLSearchParams();
  if (query.search) sp.set(ACCOUNT_PARAMS.search, query.search);
  if (query.role) sp.set(ACCOUNT_PARAMS.role, query.role.toLowerCase());
  if (query.status) sp.set(ACCOUNT_PARAMS.status, STATUS_SLUGS[query.status]);
  if (query.page && query.page > 1) sp.set(ACCOUNT_PARAMS.page, String(query.page));
  if (state.viewId) sp.set(ACCOUNT_PARAMS.view, state.viewId);
  if (state.assignId) sp.set(ACCOUNT_PARAMS.assign, state.assignId);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const hasAccountFilters = (q: AccountListQuery) => Boolean(q.search || q.role || q.status);

/* ---------- Label ---------- */

export const ROLE_META: Record<UserRole, { label: string; tone: "primary" | "warning" | "neutral"; description: string }> = {
  ADMIN: { label: "ADMIN", tone: "primary", description: "Mengelola seluruh data dan akun di Kabupaten ABC." },
  PENGELOLA: { label: "PENGELOLA", tone: "warning", description: "Mengelola destinasi yang ditugaskan kepadanya." },
  USER: { label: "USER", tone: "neutral", description: "Wisatawan; dapat mengajukan usaha di destinasi." },
};

/** Pelaku Usaha = USER dengan sedikitnya satu usaha APPROVED (bukan peran). */
export const isBusinessActor = (role: UserRole, businesses: BusinessCounts) => role === "USER" && businesses.approved > 0;

/** "Taman Lembah Aruna + Danau Seroja" */
export const joinNames = (names: string[], separator = " + ") => names.join(separator);

/** "Budi dan Maya", "A, B, dan C" */
export function listNames(names: string[]) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} dan ${names[names.length - 1]}`;
}

/* ---------- Aturan perubahan sensitif ---------- */

export type AccountGuard = { reason: "self" | "last_admin"; message: string } | null;

const isLastActiveAdmin = (account: Pick<AccountListItem, "role" | "isActive">, activeAdminCount: number) =>
  account.role === "ADMIN" && account.isActive && activeAdminCount <= 1;

/** Alasan peran akun tidak boleh diubah ke `nextRole` (null = boleh). */
export function roleChangeGuard(
  account: Pick<AccountListItem, "role" | "isActive" | "isCurrentUser">,
  nextRole: UserRole,
  activeAdminCount: number
): AccountGuard {
  if (account.isCurrentUser) return { reason: "self", message: "Anda tidak dapat mengubah peran akun sendiri." };
  if (nextRole !== "ADMIN" && isLastActiveAdmin(account, activeAdminCount))
    return { reason: "last_admin", message: "Minimal harus ada satu ADMIN aktif." };
  return null;
}

/** Alasan akun tidak boleh dinonaktifkan (null = boleh). Mengaktifkan selalu boleh. */
export function deactivateGuard(
  account: Pick<AccountListItem, "role" | "isActive" | "isCurrentUser">,
  activeAdminCount: number
): AccountGuard {
  if (account.isCurrentUser) return { reason: "self", message: "Anda tidak dapat menonaktifkan akun sendiri." };
  if (isLastActiveAdmin(account, activeAdminCount))
    return { reason: "last_admin", message: "ADMIN aktif terakhir tidak dapat dinonaktifkan." };
  return null;
}

/* ---------- Validasi input Server Action ---------- */

export const MAX_ASSIGNMENTS = 20;

export const isAccountId = isUuid;
export const isRole = (role: unknown): role is UserRole => ACCOUNT_ROLES.includes(role as UserRole);

export type AccountCreateErrors = Partial<Record<keyof AccountCreateInput, string>>;

/** Pemeriksaan awal; aturan lengkap (mis. email sudah terdaftar) tetap di backend. */
export function validateAccountCreate(input: AccountCreateInput): AccountCreateErrors {
  const errors: AccountCreateErrors = {
    name: validateAccountName(input.name),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) ? undefined : "Isi alamat email yang valid.",
    password: validateNewPassword(input.password),
    role: isRole(input.role) ? undefined : "Pilih peran.",
  };
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

export function coerceAccountCreate(raw: unknown): AccountCreateInput {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    name: text(r.name).replace(/\s+/g, " ").trim(),
    email: text(r.email).trim(),
    password: text(r.password),
    role: r.role as UserRole,
  };
}

/** Daftar id destinasi unik yang formatnya valid; null bila bukan array / terlalu banyak. */
export function coerceDestinationIds(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const ids = [...new Set(raw.filter(isUuid))];
  if (ids.length !== raw.length || ids.length > MAX_ASSIGNMENTS) return null;
  return ids;
}
