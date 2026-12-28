import type { Metadata } from "next";
import { Suspense } from "react";
import DestinationContextCard from "@/components/pengelola/shared/DestinationContextCard";
import NoDestinationState from "@/components/pengelola/shared/NoDestinationState";
import DataErrorState from "@/components/ui/DataErrorState";
import { VerificationSkeleton } from "@/components/pengelola/shared/PengelolaSkeleton";
import PengelolaPageHeader from "@/components/pengelola/shell/PengelolaPageHeader";
import VerificationView from "@/components/pengelola/verifikasi-usaha/VerificationView";
import {
  DESTINATION_PARAM,
  SIMULATE_PARAM,
  parseBusinessStatus,
  parseDestinationParam,
  parsePageParam,
  parsePengelolaSimulation,
  pengelolaHref,
  toMockSimulation,
} from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import {
  getBusinessSubmissionDetail,
  getBusinessSubmissions,
  getPengelolaContext,
  type PengelolaContext,
} from "@/services/pengelola";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { BusinessSubmissionDetail, BusinessSubmissionListResult } from "@/types/pengelola";

export const metadata: Metadata = { title: "Verifikasi Usaha" };

/** Verifikasi Usaha: pengajuan terkait destinasi, filter status, panel tinjau. */
export default function PengelolaVerificationPage({ searchParams }: PageProps<"/pengelola/verifikasi-usaha">) {
  return (
    <Suspense fallback={<VerificationSkeleton />}>
      <VerificationContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerificationContent({
  searchParams,
}: {
  searchParams: PageProps<"/pengelola/verifikasi-usaha">["searchParams"];
}) {
  await requireWorkspaceSession("pengelola");
  const params = await searchParams;
  const requestedId = parseDestinationParam(params[DESTINATION_PARAM]);
  const status = parseBusinessStatus(params.status);
  const page = parsePageParam(params.halaman);
  const simulate = toMockSimulation(parsePengelolaSimulation(params[SIMULATE_PARAM]));

  let context: PengelolaContext;
  try {
    context = await getPengelolaContext(requestedId);
  } catch (error) {
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <DataErrorState message={message} resetHref={PENGELOLA_ROUTES.verification} />;
  }

  if (!context.destination) {
    return (
      <>
        <PengelolaPageHeader
          title="Verifikasi Usaha"
          description="Tinjau pengajuan usaha yang terkait destinasi yang ditugaskan kepada Anda."
        />
        <NoDestinationState />
      </>
    );
  }

  const destination = context.destination;
  const header = (
    <PengelolaPageHeader
      title="Verifikasi Usaha"
      description={`Tinjau pengajuan usaha yang terkait ${destination.name} saja.`}
    />
  );
  const contextCard = <DestinationContextCard destinations={context.destinations} currentId={destination.id} />;

  let result: BusinessSubmissionListResult | null = null;
  const details: Record<string, BusinessSubmissionDetail> = {};
  let errorMessage: string | undefined;
  try {
    result = await getBusinessSubmissions({ destinationId: destination.id, status, page }, simulate);
    const fetched = await Promise.all(result.items.map((item) => getBusinessSubmissionDetail(item.id)));
    for (const detail of fetched) {
      if (detail) details[detail.id] = detail;
    }
  } catch (error) {
    errorMessage = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  }

  if (!result) {
    return (
      <>
        {header}
        {contextCard}
        <div className="mt-5">
          <DataErrorState
            message={errorMessage}
            resetHref={pengelolaHref(PENGELOLA_ROUTES.verification, { destinationId: destination.id })}
          />
        </div>
      </>
    );
  }

  return (
    <>
      {header}
      {contextCard}
      <div className="mt-5 sm:mt-6">
        <VerificationView
          key={`${destination.id}-${status}-${result.page}`}
          destination={destination}
          result={result}
          details={details}
          status={status}
        />
      </div>
    </>
  );
}
