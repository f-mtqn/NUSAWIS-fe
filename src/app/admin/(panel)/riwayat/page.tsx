import type { Metadata } from "next";
import { Suspense } from "react";
import AuditLogView from "@/components/admin/audit-log/AuditLogView";
import { AuditLogErrorState, AuditLogSkeleton } from "@/components/admin/audit-log/AuditLogStates";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import { parseAuditParams } from "@/lib/admin-audit-log";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import {
  getAuditActorSuggestions,
  getAuditLogDetail,
  getAuditLogs,
  type MockSimulation,
} from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { AuditActorSuggestion, AuditLogDetail, AuditLogListResult } from "@/types/admin";

export const metadata: Metadata = { title: "Riwayat Perubahan" };

const SIMULATIONS: MockSimulation[] = ["empty", "error", "slow"];

type Params = PageProps<"/admin/riwayat">["searchParams"];

/**
 * Riwayat Perubahan (Audit Log): telusuri tindakan admin, pengelola, dan pengguna
 * di seluruh Kabupaten ABC. HANYA-BACA — halaman ini tidak punya Server Action.
 * Header statis langsung tampil; data bergantung query string sehingga di-stream di dalam Suspense.
 */
export default function AdminAuditLogPage({ searchParams }: PageProps<"/admin/riwayat">) {
  return (
    <>
      <AdminPageHeader
        title="Riwayat Perubahan"
        description={
          <>
            <p>Telusuri tindakan admin dan pengelola di seluruh Kabupaten ABC. Catatan otomatis hanya dapat dibaca.</p>
            <p>Cakupan: seluruh Kabupaten ABC, tidak dibatasi penugasan.</p>
          </>
        }
      />

      <Suspense fallback={<AuditLogSkeleton />}>
        <AuditLogContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function AuditLogContent({ searchParams }: { searchParams: Params }) {
  await requireWorkspaceSession("admin");
  const state = parseAuditParams(await searchParams);
  const simulate = SIMULATIONS.find((s) => s === state.simulate);

  let data: [AuditLogListResult, AuditActorSuggestion[], AuditLogDetail | null];
  try {
    data = await Promise.all([
      getAuditLogs(state.query, simulate),
      getAuditActorSuggestions(),
      // ?log=<id> membuka panel rincian, meski catatannya di luar halaman/filter aktif
      state.logId && simulate !== "empty" ? getAuditLogDetail(state.logId) : Promise.resolve(null),
    ]);
  } catch (error) {
    // Pesan error server hanya ditampilkan saat development
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <AuditLogErrorState message={message} resetHref={ADMIN_ROUTES.history} />;
  }

  const [result, actors, initialDetail] = data;

  return (
    <AuditLogView
      result={result}
      actors={simulate === "empty" ? [] : actors}
      state={state}
      initialDetail={initialDetail}
      routes={{
        destinations: ADMIN_ROUTES.destinations,
        accounts: ADMIN_ROUTES.accounts,
        businessVerification: ADMIN_ROUTES.businessVerification,
        masterData: ADMIN_ROUTES.categories,
      }}
    />
  );
}
