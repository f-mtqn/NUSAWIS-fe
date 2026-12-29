import { cache } from "react";
import { ACCOUNT_PAGE_SIZE } from "@/lib/admin-accounts";
import { getWorkspaceSession } from "@/services/auth/workspace-session";
import { apiGet, apiSend, getAllPages, getPage, mapPool, countRows, slicePage, toOption } from "@/services/backend";
import type {
  AccountCreateInput,
  AccountDetail,
  AccountListItem,
  AccountListQuery,
  AccountListResult,
  AssignableDestination,
  AssignmentOverview,
  BusinessCounts,
  ReferenceOption,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";
import type { BackendBusinessReview, BackendManagedItem, BackendManager, BackendUser } from "@/types/backend";
import { getDestinationIndex } from "./destinations";

/*
 * Backend menyimpan penugasan per destinasi (GET /destinations/{id}/managers) dan pemilik per
 * usaha, tanpa ringkasan per akun. Keduanya dikumpulkan sekali per request lalu dibalik di sini.
 */

const USERS = "/users";

export const getAllUsers = cache(() => getAllPages<BackendUser>(USERS));
const getAdmins = cache(() => getAllPages<BackendUser>(USERS, { role: "ADMIN" }));
export const getAllBusinesses = cache(() => getAllPages<BackendBusinessReview>("/businesses"));

const managersPath = (destinationId: string) => `/destinations/${encodeURIComponent(destinationId)}/managers`;

/** Semua destinasi beserta pengelolanya. */
const getManagedDestinations = cache(async (): Promise<{ destination: BackendManagedItem; managers: BackendManager[] }[]> => {
  const destinations = [...(await getDestinationIndex()).values()];
  return mapPool(destinations, async (destination) => ({
    destination,
    managers: await apiGet<BackendManager[]>(managersPath(destination.id)),
  }));
});

async function assignmentsByManager(): Promise<Map<string, ReferenceOption[]>> {
  const result = new Map<string, ReferenceOption[]>();
  for (const { destination, managers } of await getManagedDestinations())
    for (const m of managers) result.set(m.id, [...(result.get(m.id) ?? []), toOption(destination)]);
  return result;
}

const countBusinesses = (rows: BackendBusinessReview[]): BusinessCounts => ({
  approved: rows.filter((b) => b.status === "APPROVED").length,
  pending: rows.filter((b) => b.status === "PENDING").length,
  rejected: rows.filter((b) => b.status === "REJECTED").length,
});

async function toAccounts(users: BackendUser[]): Promise<AccountListItem[]> {
  const [assignments, businesses, session] = await Promise.all([
    users.some((u) => u.role === "PENGELOLA") ? assignmentsByManager() : new Map<string, ReferenceOption[]>(),
    users.length > 0 ? getAllBusinesses() : [],
    getWorkspaceSession("admin"),
  ]);
  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.is_active,
    assignments: assignments.get(u.id) ?? [],
    businesses: countBusinesses(businesses.filter((b) => b.owner.id === u.id)),
    isCurrentUser: u.id === session?.id,
    createdAt: u.created_at,
  }));
}

export const getActiveAdminCount = async () => (await getAdmins()).filter((u) => u.is_active).length;

/** Backend menyaring nama/surel & peran; status aktif disaring di sini. */
export async function getAccounts(query: AccountListQuery = {}): Promise<AccountListResult> {
  const { search: q, role, status, page = 1, pageSize = ACCOUNT_PAGE_SIZE } = query;
  const [slice, scopeTotal, activeAdminCount] = await Promise.all([
    status
      ? getAllPages<BackendUser>(USERS, { q, role }).then((rows) =>
          slicePage(rows.filter((u) => u.is_active === (status === "ACTIVE")), page, pageSize)
        )
      : getPage<BackendUser>(USERS, { q, role }, page, pageSize),
    countRows(USERS),
    getActiveAdminCount(),
  ]);
  return { ...slice, items: await toAccounts(slice.items), scopeTotal, activeAdminCount };
}

/** Backend tidak punya GET /users/{id}, jadi akun dicari dari daftar. */
export async function getAccountDetail(id: string): Promise<AccountDetail | null> {
  const user = (await getAllUsers()).find((u) => u.id === id);
  if (!user) return null;
  const [[account], businesses] = await Promise.all([toAccounts([user]), getAllBusinesses()]);
  return {
    ...account,
    businessList: businesses
      .filter((b) => b.owner.id === id)
      .map((b) => ({ id: b.id, name: b.name, categoryName: b.category.name, status: b.status, submittedAt: b.created_at })),
  };
}

export async function getAssignmentOverview(): Promise<AssignmentOverview> {
  const relations = new Map<string, AssignmentOverview["relations"][number]>();
  const shared: AssignmentOverview["shared"] = [];
  for (const { destination, managers } of await getManagedDestinations()) {
    for (const m of managers) {
      const relation = relations.get(m.id) ?? { manager: { id: m.id, name: m.name, isActive: m.is_active }, destinations: [] };
      relation.destinations.push(toOption(destination));
      relations.set(m.id, relation);
    }
    if (managers.length > 1) shared.push({ destination: toOption(destination), managers: managers.map((m) => m.name) });
  }
  return { relations: [...relations.values()].sort((a, b) => a.manager.name.localeCompare(b.manager.name, "id")), shared };
}

export async function getAssignableDestinations(): Promise<AssignableDestination[]> {
  return (await getManagedDestinations()).map(({ destination, managers }) => ({
    ...toOption(destination),
    district: destination.district.name,
    status: destination.status,
    managers: managers.map(({ id, name }) => ({ id, name })),
  }));
}

export async function createAccount({ name, email, password, role }: AccountCreateInput): Promise<void> {
  await apiSend<BackendUser>(USERS, "POST", { name, email, password, role });
}

/** Keluar dari peran PENGELOLA menghapus penugasannya di backend; yang dilepas dikembalikan untuk pemberitahuan. */
export async function updateAccountRole(id: string, role: UserRole): Promise<{ removed: ReferenceOption[] }> {
  const removed = role === "PENGELOLA" ? [] : ((await assignmentsByManager()).get(id) ?? []);
  await apiSend(`${USERS}/${encodeURIComponent(id)}/role`, "PATCH", { role });
  return { removed };
}

export async function updateAccountStatus(id: string, isActive: boolean): Promise<void> {
  await apiSend(`${USERS}/${encodeURIComponent(id)}/active`, "PATCH", { is_active: isActive });
}

/** Samakan penugasan dengan `destinationIds`: hanya selisihnya yang dikirim. */
export async function updateAccountAssignments(id: string, destinationIds: string[]): Promise<void> {
  const current = new Set(((await assignmentsByManager()).get(id) ?? []).map((d) => d.id));
  const wanted = new Set(destinationIds);
  const send = (method: "PUT" | "DELETE") => (destinationId: string) =>
    apiSend(`${managersPath(destinationId)}/${encodeURIComponent(id)}`, method);
  await mapPool([...wanted].filter((d) => !current.has(d)), send("PUT"));
  await mapPool([...current].filter((d) => !wanted.has(d)), send("DELETE"));
}
