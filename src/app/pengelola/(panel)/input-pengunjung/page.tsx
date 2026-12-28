import type { Metadata } from "next";
import { Suspense } from "react";
import VisitorEntryView from "@/components/pengelola/input-pengunjung/VisitorEntryView";
import DestinationContextCard from "@/components/pengelola/shared/DestinationContextCard";
import NoDestinationState from "@/components/pengelola/shared/NoDestinationState";
import DataErrorState from "@/components/ui/DataErrorState";
import { VisitorEntrySkeleton } from "@/components/pengelola/shared/PengelolaSkeleton";
import PengelolaPageHeader from "@/components/pengelola/shell/PengelolaPageHeader";
import {
  DESTINATION_PARAM,
  SIMULATE_PARAM,
  crowdSnapshot,
  parseDestinationParam,
  parsePengelolaSimulation,
  pengelolaHref,
  toMockSimulation,
} from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import {
  getCrowdThresholds,
  getPengelolaContext,
  getVisitorDayLog,
  type PengelolaContext,
} from "@/services/pengelola";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { CrowdRule, VisitorLogResult } from "@/types/pengelola";
import { recordVisitorEntryAction } from "./actions";

export const metadata: Metadata = { title: "Input Pengunjung" };

/** Input Pengunjung: form MASUK/KELUAR, keramaian live, dan riwayat hari ini. */
export default function PengelolaVisitorEntryPage({ searchParams }: PageProps<"/pengelola/input-pengunjung">) {
  return (
    <Suspense fallback={<VisitorEntrySkeleton />}>
      <VisitorEntryContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VisitorEntryContent({
  searchParams,
}: {
  searchParams: PageProps<"/pengelola/input-pengunjung">["searchParams"];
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
    return <DataErrorState message={message} resetHref={PENGELOLA_ROUTES.visitors} />;
  }

  if (!context.destination) {
    return (
      <>
        <PengelolaPageHeader
          title="Input Pengunjung"
          description="Catat pengunjung masuk dan keluar destinasi yang ditugaskan kepada Anda."
        />
        <NoDestinationState />
      </>
    );
  }

  const destination = context.destination;
  const header = (
    <PengelolaPageHeader
      title="Input Pengunjung"
      description={`Catat pengunjung masuk dan keluar ${destination.name}.`}
    />
  );
  const contextCard = <DestinationContextCard destinations={context.destinations} currentId={destination.id} />;

  let loaded: { log: VisitorLogResult; rule: CrowdRule } | null = null;
  let errorMessage: string | undefined;
  try {
    const [log, rule] = await Promise.all([getVisitorDayLog(destination.id, simulate), getCrowdThresholds()]);
    loaded = { log, rule };
  } catch (error) {
    errorMessage = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  }

  if (!loaded) {
    return (
      <>
        {header}
        {contextCard}
        <div className="mt-5">
          <DataErrorState
            message={errorMessage}
            resetHref={pengelolaHref(PENGELOLA_ROUTES.visitors, { destinationId: destination.id })}
          />
        </div>
      </>
    );
  }

  const crowd = crowdSnapshot({
    current: loaded.log.totals.inside,
    capacity: destination.capacity,
    rule: loaded.rule,
    updatedAt: loaded.log.updatedAt,
  });

  return (
    <>
      {header}
      {contextCard}
      <div className="mt-5 sm:mt-6">
        <VisitorEntryView
          key={destination.id}
          destination={destination}
          initialLog={loaded.log}
          initialCrowd={crowd}
          rule={loaded.rule}
          record={recordVisitorEntryAction}
        />
      </div>
    </>
  );
}
