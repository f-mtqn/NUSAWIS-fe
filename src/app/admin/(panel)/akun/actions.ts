"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { refresh, revalidatePath } from "next/cache";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import {
  ROLE_META,
  coerceDestinationIds,
  deactivateGuard,
  isAccountId,
  isRole,
  listNames,
  roleChangeGuard,
} from "@/lib/admin-accounts";
import {
  getAccountDetail,
  getAccounts,
  updateAccountAssignments,
  updateAccountRole,
  updateAccountStatus,
} from "@/services/admin";
import type { AccountMutationResult } from "@/types/admin";

/*
 * Server Action Kelola Akun & Peran. Input divalidasi ulang dan aturan sensitif
 * (akun sendiri, ADMIN aktif terakhir) dicek di server memakai aturan yang sama
 * dengan klien.
 */

const INVALID: AccountMutationResult = { ok: false, reason: "not_found", message: "Akun tidak valid." };

function toFailure(error: unknown): AccountMutationResult {
  const message = error instanceof Error ? error.message : "";
  const match = /^(NOT_FOUND|SELF|LAST_ADMIN|VALIDATION):\s*(.*)$/.exec(message);
  if (match) {
    const reason = ({ NOT_FOUND: "not_found", SELF: "self", LAST_ADMIN: "last_admin", VALIDATION: "validation" } as const)[
      match[1] as "NOT_FOUND" | "SELF" | "LAST_ADMIN" | "VALIDATION"
    ];
    return { ok: false, reason, message: match[2] };
  }
  return { ok: false, reason: "error", message: "Perubahan gagal disimpan. Periksa koneksi lalu coba lagi." };
}

async function loadAccount(id: string) {
  const [account, { activeAdminCount }] = await Promise.all([getAccountDetail(id), getAccounts({ pageSize: 1 })]);
  return { account, activeAdminCount };
}

export async function changeAccountRoleAction(request: { id: unknown; role: unknown }): Promise<AccountMutationResult> {
  await requireWorkspaceSession("admin");
  if (!isAccountId(request.id)) return INVALID;
  if (!isRole(request.role)) return { ok: false, reason: "validation", message: "Peran tidak dikenal." };
  const role = request.role;

  try {
    const { account, activeAdminCount } = await loadAccount(request.id);
    if (!account) return { ok: false, reason: "not_found", message: "Akun tidak ditemukan." };
    if (account.role === role) return { ok: true, message: `Peran ${account.name} tetap ${role}.` };

    const guard = roleChangeGuard(account, role, activeAdminCount);
    if (guard) return { ok: false, ...guard };

    const { removed } = await updateAccountRole(account.id, role);
    revalidatePath(ADMIN_ROUTES.history);
    refresh();
    const released = removed.length ? ` Penugasan dilepas: ${listNames(removed.map((d) => d.name))}.` : "";
    return {
      ok: true,
      message: `Peran ${account.name} diubah dari ${ROLE_META[account.role].label} menjadi ${ROLE_META[role].label}.${released}`,
    };
  } catch (error) {
    return toFailure(error);
  }
}

export async function changeAccountStatusAction(request: { id: unknown; isActive: unknown }): Promise<AccountMutationResult> {
  await requireWorkspaceSession("admin");
  if (!isAccountId(request.id)) return INVALID;
  if (typeof request.isActive !== "boolean") return { ok: false, reason: "validation", message: "Status tidak valid." };
  const isActive = request.isActive;

  try {
    const { account, activeAdminCount } = await loadAccount(request.id);
    if (!account) return { ok: false, reason: "not_found", message: "Akun tidak ditemukan." };
    if (account.isActive === isActive) {
      return { ok: true, message: `Akun ${account.name} sudah ${isActive ? "aktif" : "nonaktif"}.` };
    }
    if (!isActive) {
      const guard = deactivateGuard(account, activeAdminCount);
      if (guard) return { ok: false, ...guard };
    }

    await updateAccountStatus(account.id, isActive);
    revalidatePath(ADMIN_ROUTES.history);
    refresh();
    return {
      ok: true,
      message: isActive
        ? `Akun ${account.name} diaktifkan kembali.`
        : `Akun ${account.name} dinonaktifkan dan tidak dapat masuk ke NUSAWIS.`,
    };
  } catch (error) {
    return toFailure(error);
  }
}

export async function saveAssignmentsAction(request: { id: unknown; destinationIds: unknown }): Promise<AccountMutationResult> {
  await requireWorkspaceSession("admin");
  if (!isAccountId(request.id)) return INVALID;
  const destinationIds = coerceDestinationIds(request.destinationIds);
  if (!destinationIds) return { ok: false, reason: "validation", message: "Daftar destinasi tidak valid (maksimal 20)." };

  try {
    const account = await getAccountDetail(request.id);
    if (!account) return { ok: false, reason: "not_found", message: "Akun tidak ditemukan." };
    if (account.role !== "PENGELOLA") {
      return { ok: false, reason: "validation", message: "Hanya PENGELOLA yang dapat ditugaskan ke destinasi." };
    }

    await updateAccountAssignments(account.id, destinationIds);
    revalidatePath(ADMIN_ROUTES.history);
    refresh();
    return {
      ok: true,
      message: destinationIds.length
        ? `Penugasan ${account.name} disimpan: ${destinationIds.length} destinasi.`
        : `Semua penugasan ${account.name} dilepas.`,
    };
  } catch (error) {
    return toFailure(error);
  }
}
