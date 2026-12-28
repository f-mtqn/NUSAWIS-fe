import type { Metadata } from "next";
import { Suspense } from "react";
import { VerificationErrorState, VerificationSkeleton } from "@/components/admin/business-verification/VerificationStates";
import VerificationView from "@/components/admin/business-verification/VerificationView";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import { parseBusinessParams } from "@/lib/admin-business-verification";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import {
  getBusinessDestinationOptions,
  getBusinessSubmissionDetail,
  getBusinessSubmissions,
  type MockSimulation,
} from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { BusinessDestinationOption, BusinessSubmissionDetail, BusinessSubmissionListResult } from "@/types/admin";
import { decideBusinessSubmissionAction } from "./actions";

export const metadata: Metadata = { title: "Verifikasi Usaha" };

const SIMULATIONS: MockSimulation[] = ["empty", "error", "slow"];

type Params = PageProps<"/admin/verifikasi">["searchParams"];

/**
 * Verifikasi Usaha: cari & saring pengajuan, tinjau detail, lalu setujui atau
 * tolak (dengan alasan wajib). Header statis langsung tampil; data bergantung
 * query string sehingga di-stream di dalam Suspense.
 */
export default function AdminBusinessVerificationPage({ searchParams }: PageProps<"/admin/verifikasi">) {
  return (
    <>
      <AdminPageHeader
        title="Verifikasi Usaha"
        description={
          <>
            <p>Tinjau pengajuan usaha yang terkait seluruh destinasi Kabupaten ABC, termasuk yang tidak ditugaskan kepada Anda.</p>
            <p>Cakupan: seluruh Kabupaten ABC, tidak dibatasi penugasan.</p>
          </>
        }
      />

      <Suspense fallback={<VerificationSkeleton />}>
        <VerificationContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function VerificationContent({ searchParams }: { searchParams: Params }) {
  await requireWorkspaceSession("admin");
  const state = parseBusinessParams(await searchParams);
  const simulate = SIMULATIONS.find((s) => s === state.simulate);

  let data: [BusinessSubmissionListResult, BusinessDestinationOption[], BusinessSubmissionDetail | null];
  try {
    data = await Promise.all([
      getBusinessSubmissions(state.query, simulate),
      getBusinessDestinationOptions(),
      // ?tinjau=<id> membuka panel tinjau, meski pengajuannya di luar halaman/filter aktif
      state.reviewId && simulate !== "empty" ? getBusinessSubmissionDetail(state.reviewId) : Promise.resolve(null),
    ]);
  } catch (error) {
    // Pesan error server hanya ditampilkan saat development
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <VerificationErrorState message={message} resetHref={ADMIN_ROUTES.businessVerification} />;
  }

  const [result, destinations, initialDetail] = data;

  return (
    <VerificationView
      result={result}
      destinations={simulate === "empty" ? [] : destinations}
      state={state}
      initialDetail={initialDetail}
      routes={{ accounts: ADMIN_ROUTES.accounts, destinations: ADMIN_ROUTES.destinations, history: ADMIN_ROUTES.history }}
      decide={decideBusinessSubmissionAction}
    />
  );
}
