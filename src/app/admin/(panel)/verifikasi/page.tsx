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
  getLinkableDestinations,
} from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type {
  BusinessDestinationOption,
  BusinessSubmissionDetail,
  BusinessSubmissionListResult,
  ReferenceOption,
} from "@/types/admin";
import { decideBusinessSubmissionAction } from "./actions";

export const metadata: Metadata = { title: "Verifikasi Usaha" };

type Params = PageProps<"/admin/verifikasi">["searchParams"];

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

  let data: [BusinessSubmissionListResult, BusinessDestinationOption[], BusinessSubmissionDetail | null];
  let linkable: ReferenceOption[] = [];
  try {
    data = await Promise.all([
      getBusinessSubmissions(state.query),
      getBusinessDestinationOptions(),
      state.reviewId ? getBusinessSubmissionDetail(state.reviewId) : Promise.resolve(null),
    ]);
    if (data[2]?.status === "PENDING") linkable = await getLinkableDestinations();
  } catch (error) {
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <VerificationErrorState message={message} resetHref={ADMIN_ROUTES.businessVerification} />;
  }

  const [result, destinations, initialDetail] = data;

  return (
    <VerificationView
      result={result}
      destinations={destinations}
      state={state}
      initialDetail={initialDetail}
      linkableDestinations={linkable}
      routes={{ accounts: ADMIN_ROUTES.accounts, destinations: ADMIN_ROUTES.destinations, history: ADMIN_ROUTES.history }}
      decide={decideBusinessSubmissionAction}
    />
  );
}
