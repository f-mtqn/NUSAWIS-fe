import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountsErrorState, AccountsSkeleton } from "@/components/admin/accounts/AccountsStates";
import AccountsView from "@/components/admin/accounts/AccountsView";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import { parseAccountParams } from "@/lib/admin-accounts";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import {
  getAccountDetail,
  getAccounts,
  getAssignableDestinations,
  getAssignmentOverview,
  type MockSimulation,
} from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { AccountDetail, AccountListResult, AssignableDestination, AssignmentOverview } from "@/types/admin";
import { changeAccountRoleAction, changeAccountStatusAction, saveAssignmentsAction } from "./actions";

export const metadata: Metadata = { title: "Kelola Akun & Peran" };

const SIMULATIONS: MockSimulation[] = ["empty", "error", "slow"];

type Params = PageProps<"/admin/akun">["searchParams"];

/**
 * Kelola Akun & Peran: cari akun, ubah peran, aktif/nonaktif, dan tugaskan
 * destinasi ke PENGELOLA. Header statis langsung tampil; data bergantung query
 * string sehingga di-stream di dalam Suspense.
 */
export default function AdminAccountsPage({ searchParams }: PageProps<"/admin/akun">) {
  return (
    <>
      <AdminPageHeader
        title="Kelola Akun & Peran"
        description={
          <>
            <p>
              Atur peran, status aktif, dan penugasan pengelola di Kabupaten ABC. Perubahan sensitif memerlukan
              konfirmasi.
            </p>
            <p>Cakupan: seluruh Kabupaten ABC, tidak dibatasi penugasan.</p>
          </>
        }
      />

      <Suspense fallback={<AccountsSkeleton />}>
        <AccountsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function AccountsContent({ searchParams }: { searchParams: Params }) {
  await requireWorkspaceSession("admin");
  const state = parseAccountParams(await searchParams);
  const simulate = SIMULATIONS.find((s) => s === state.simulate);

  let data: [AccountListResult, AssignmentOverview, AssignableDestination[], AccountDetail | null, AccountDetail | null];
  try {
    data = await Promise.all([
      getAccounts(state.query, simulate),
      getAssignmentOverview(simulate),
      getAssignableDestinations(),
      // ?lihat=<id> / ?tugaskan=<id> membuka panel, meski akunnya di luar halaman/filter aktif
      state.viewId ? getAccountDetail(state.viewId) : Promise.resolve(null),
      state.assignId ? getAccountDetail(state.assignId) : Promise.resolve(null),
    ]);
  } catch (error) {
    // Pesan error server hanya ditampilkan saat development
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <AccountsErrorState message={message} resetHref={ADMIN_ROUTES.accounts} />;
  }

  const [result, overview, assignable, initialDetail, assignTarget] = data;

  return (
    <AccountsView
      result={result}
      state={state}
      overview={overview}
      assignable={assignable}
      initialDetail={initialDetail}
      // Hanya PENGELOLA yang dapat ditugaskan
      initialAssign={assignTarget?.role === "PENGELOLA" ? assignTarget : null}
      routes={{ destinations: ADMIN_ROUTES.destinations, businessVerification: ADMIN_ROUTES.businessVerification }}
      actions={{
        changeRole: changeAccountRoleAction,
        changeStatus: changeAccountStatusAction,
        saveAssignments: saveAssignmentsAction,
      }}
    />
  );
}
