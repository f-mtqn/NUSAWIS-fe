import type { Metadata } from "next";
import { Suspense } from "react";
import RingkasanView from "@/components/pengelola/ringkasan/RingkasanView";
import DestinationContextCard from "@/components/pengelola/shared/DestinationContextCard";
import NoDestinationState from "@/components/pengelola/shared/NoDestinationState";
import DataErrorState from "@/components/ui/DataErrorState";
import { RingkasanSkeleton } from "@/components/pengelola/shared/PengelolaSkeleton";
import PengelolaPageHeader from "@/components/pengelola/shell/PengelolaPageHeader";
import {
  DESTINATION_PARAM,
  SIMULATE_PARAM,
  parseDestinationParam,
  parsePengelolaSimulation,
  pengelolaHref,
  toMockSimulation,
} from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { getPengelolaContext, getRingkasan, type PengelolaContext } from "@/services/pengelola";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { RingkasanData } from "@/types/pengelola";

export const metadata: Metadata = { title: "Ringkasan" };

/**
 * Ringkasan: metrik operasional, badge keramaian, tren kunjungan harian, dan
 * dua tindakan cepat. Header + pemilih destinasi ikut di-resolve di server agar
 * nama destinasi pada deskripsi selalu sesuai pilihan.
 */
export default function PengelolaRingkasanPage({ searchParams }: PageProps<"/pengelola">) {
  return (
    <Suspense fallback={<RingkasanSkeleton />}>
      <RingkasanContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RingkasanContent({
  searchParams,
}: {
  searchParams: PageProps<"/pengelola">["searchParams"];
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
    return <DataErrorState message={message} resetHref={PENGELOLA_ROUTES.summary} />;
  }

  if (!context.destination) {
    return (
      <>
        <PengelolaPageHeader
          title="Ringkasan"
          description="Pantau operasional destinasi yang ditugaskan kepada Anda."
        />
        <NoDestinationState />
      </>
    );
  }

  const destination = context.destination;
  const header = (
    <PengelolaPageHeader
      title="Ringkasan"
      description={`Pantau operasional ${destination.name}, destinasi yang ditugaskan kepada Anda.`}
    />
  );
  const contextCard = <DestinationContextCard destinations={context.destinations} currentId={destination.id} />;

  let data: RingkasanData | null = null;
  let errorMessage: string | undefined;
  try {
    data = await getRingkasan(destination.id, simulate);
  } catch (error) {
    errorMessage = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  }

  if (!data) {
    return (
      <>
        {header}
        {contextCard}
        <div className="mt-5">
          <DataErrorState
            message={errorMessage}
            resetHref={pengelolaHref(PENGELOLA_ROUTES.summary, { destinationId: destination.id })}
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
        <RingkasanView data={data} />
      </div>
    </>
  );
}
