import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import DestinationsErrorState from "@/components/admin/destinations/DestinationsErrorState";
import DestinationsSkeleton from "@/components/admin/destinations/DestinationsSkeleton";
import DestinationsView from "@/components/admin/destinations/DestinationsView";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import { buttonClasses } from "@/components/ui/Button";
import { parseDestinationParams } from "@/lib/admin-destinations";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import {
  getDestinationById,
  getDestinationFilterOptions,
  getDestinations,
  type MockSimulation,
} from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { DestinationFilterOptions, DestinationListItem, DestinationListResult } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import { updateDestinationStatusesAction } from "./actions";

export const metadata: Metadata = { title: "Kelola Destinasi" };

const SIMULATIONS: MockSimulation[] = ["empty", "error", "slow"];

type Params = PageProps<"/admin/destinasi">["searchParams"];

const toSimulation = (value?: string) => SIMULATIONS.find((s) => s === value);

export default function AdminDestinationsPage({ searchParams }: PageProps<"/admin/destinasi">) {
  return (
    <>
      <AdminPageHeader
        title="Kelola Destinasi"
        description={
          <>
            <p>
              Kelola{" "}
              <Suspense fallback={<span className="inline-block h-4 w-8 animate-pulse rounded bg-slate-200 align-middle" />}>
                <ScopeTotal searchParams={searchParams} />
              </Suspense>{" "}
              destinasi di seluruh Kabupaten ABC. Pilih satu atau beberapa destinasi untuk memperbarui status.
            </p>
            <p>Cakupan: seluruh Kabupaten ABC, tidak dibatasi penugasan.</p>
          </>
        }
        actions={
          <Link href={ADMIN_ROUTES.destinationForm} className={buttonClasses()}>
            <AdminIcon name="plus" className="h-4 w-4" />
            Tambah Destinasi
          </Link>
        }
      />

      {/* Data bergantung query string (runtime), jadi di-stream di dalam Suspense */}
      <Suspense fallback={<DestinationsSkeleton />}>
        <DestinationsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** Jumlah seluruh destinasi dalam cakupan (tanpa filter) untuk deskripsi header. */
async function ScopeTotal({ searchParams }: { searchParams: Params }) {
  const { simulate } = parseDestinationParams(await searchParams);
  const scopeTotal = await getDestinations({ page: 1, pageSize: 1 }, toSimulation(simulate)).then(
    (r) => r.scopeTotal,
    () => null
  );
  if (scopeTotal === null) return <>seluruh</>;
  return <strong className="font-semibold text-ink">{formatNumber(scopeTotal)}</strong>;
}

async function DestinationsContent({ searchParams }: { searchParams: Params }) {
  await requireWorkspaceSession("admin");
  const state = parseDestinationParams(await searchParams);
  const simulate = toSimulation(state.simulate);

  let data: [DestinationListResult, DestinationFilterOptions, DestinationListItem | null];
  try {
    data = await Promise.all([
      getDestinations(state.query, simulate),
      getDestinationFilterOptions(),
      // ?tinjau=<id> membuka panel detail, meski destinasinya di luar halaman/filter aktif
      state.detailId ? getDestinationById(state.detailId) : Promise.resolve(null),
    ]);
  } catch (error) {
    // Pesan error server hanya ditampilkan saat development
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <DestinationsErrorState message={message} resetHref={ADMIN_ROUTES.destinations} />;
  }

  const [result, filterOptions, initialDetail] = data;

  return (
    <DestinationsView
      result={result}
      filterOptions={filterOptions}
      state={state}
      initialDetail={initialDetail}
      routes={{
        create: ADMIN_ROUTES.destinationForm,
        edit: ADMIN_ROUTES.destinationForm,
        history: ADMIN_ROUTES.history,
      }}
      updateStatus={updateDestinationStatusesAction}
    />
  );
}
