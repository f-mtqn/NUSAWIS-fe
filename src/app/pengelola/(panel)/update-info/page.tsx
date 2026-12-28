import type { Metadata } from "next";
import { Suspense } from "react";
import DestinationContextCard from "@/components/pengelola/shared/DestinationContextCard";
import NoDestinationState from "@/components/pengelola/shared/NoDestinationState";
import DataErrorState from "@/components/ui/DataErrorState";
import { UpdateInfoSkeleton } from "@/components/pengelola/shared/PengelolaSkeleton";
import PengelolaPageHeader from "@/components/pengelola/shell/PengelolaPageHeader";
import UpdateInfoView from "@/components/pengelola/update-info/UpdateInfoView";
import {
  DESTINATION_PARAM,
  SIMULATE_PARAM,
  parseDestinationParam,
  parsePengelolaSimulation,
  pengelolaHref,
  toMockSimulation,
} from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { getDestinationInfo, getPengelolaContext, type PengelolaContext } from "@/services/pengelola";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { DestinationInfo } from "@/types/pengelola";
import { saveDestinationInfoAction } from "./actions";

export const metadata: Metadata = { title: "Update Info Wisata" };

/** Update Info Wisata: identitas tetap, form informasi publik, dan galeri foto. */
export default function PengelolaUpdateInfoPage({ searchParams }: PageProps<"/pengelola/update-info">) {
  return (
    <Suspense fallback={<UpdateInfoSkeleton />}>
      <UpdateInfoContent searchParams={searchParams} />
    </Suspense>
  );
}

async function UpdateInfoContent({
  searchParams,
}: {
  searchParams: PageProps<"/pengelola/update-info">["searchParams"];
}) {
  await requireWorkspaceSession("pengelola");
  const params = await searchParams;
  const requestedId = parseDestinationParam(params[DESTINATION_PARAM]);
  const simulate = toMockSimulation(parsePengelolaSimulation(params[SIMULATE_PARAM]));

  let context: PengelolaContext;
  try {
    context = await getPengelolaContext(requestedId);
  } catch (error) {
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <DataErrorState message={message} resetHref={PENGELOLA_ROUTES.info} />;
  }

  if (!context.destination) {
    return (
      <>
        <PengelolaPageHeader
          title="Update Info Wisata"
          description="Perbarui informasi publik destinasi yang ditugaskan kepada Anda."
        />
        <NoDestinationState />
      </>
    );
  }

  const destination = context.destination;
  const header = (
    <PengelolaPageHeader
      title="Update Info Wisata"
      description={`Perbarui informasi publik ${destination.name}.`}
    />
  );
  const contextCard = <DestinationContextCard destinations={context.destinations} currentId={destination.id} />;

  let info: DestinationInfo | null = null;
  let errorMessage: string | undefined;
  try {
    info = await getDestinationInfo(destination.id, simulate);
  } catch (error) {
    errorMessage = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  }

  if (!info) {
    return (
      <>
        {header}
        {contextCard}
        <div className="mt-5">
          <DataErrorState
            message={errorMessage ?? "Informasi destinasi tidak ditemukan."}
            resetHref={pengelolaHref(PENGELOLA_ROUTES.info, { destinationId: destination.id })}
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
        <UpdateInfoView key={info.id} info={info} save={saveDestinationInfoAction} />
      </div>
    </>
  );
}
