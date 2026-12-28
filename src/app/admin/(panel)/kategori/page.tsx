import type { Metadata } from "next";
import { Suspense } from "react";
import { MasterDataErrorState, MasterDataSkeleton } from "@/components/admin/master-data/MasterDataStates";
import MasterDataView from "@/components/admin/master-data/MasterDataView";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import { parseMasterDataParams } from "@/lib/admin-master-data";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { getMasterData, type MockSimulation } from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { MasterData } from "@/types/admin";
import {
  deleteFacilityAction,
  saveCategoryAction,
  saveDistrictAction,
  saveFacilityAction,
  saveThresholdsAction,
} from "./actions";

export const metadata: Metadata = { title: "Kelola Kategori & Data Dasar" };

const SIMULATIONS: MockSimulation[] = ["empty", "error", "slow"];

/**
 * Kelola Kategori & Data Dasar: kategori, kecamatan, fasilitas, dan ambang keramaian.
 * Header statis langsung tampil; data di-stream di dalam Suspense karena bergantung
 * query string (?simulate= untuk mode mock).
 */
export default function MasterDataPage({ searchParams }: PageProps<"/admin/kategori">) {
  return (
    <>
      <AdminPageHeader
        title="Kelola Kategori & Data Dasar"
        description={
          <>
            <p>Kelola referensi destinasi dan aturan keramaian yang digunakan di seluruh Kabupaten ABC.</p>
            <p>Cakupan: seluruh Kabupaten ABC, tidak dibatasi penugasan.</p>
          </>
        }
      />

      <Suspense fallback={<MasterDataSkeleton />}>
        <MasterDataContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function MasterDataContent({ searchParams }: { searchParams: PageProps<"/admin/kategori">["searchParams"] }) {
  await requireWorkspaceSession("admin");
  const { simulate } = parseMasterDataParams(await searchParams);

  let data: MasterData;
  try {
    data = await getMasterData(SIMULATIONS.find((s) => s === simulate));
  } catch (error) {
    // Pesan error server hanya ditampilkan saat development
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <MasterDataErrorState message={message} />;
  }

  return (
    <MasterDataView
      data={data}
      routes={{ destinations: ADMIN_ROUTES.destinations }}
      actions={{
        saveCategory: saveCategoryAction,
        saveDistrict: saveDistrictAction,
        saveFacility: saveFacilityAction,
        deleteFacility: deleteFacilityAction,
        saveThresholds: saveThresholdsAction,
      }}
    />
  );
}
