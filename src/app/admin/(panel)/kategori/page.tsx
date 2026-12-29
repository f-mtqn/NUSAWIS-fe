import type { Metadata } from "next";
import { Suspense } from "react";
import { MasterDataErrorState, MasterDataSkeleton } from "@/components/admin/master-data/MasterDataStates";
import MasterDataView from "@/components/admin/master-data/MasterDataView";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { getMasterData } from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { MasterData } from "@/types/admin";
import {
  deleteCategoryAction,
  deleteDistrictAction,
  deleteFacilityAction,
  saveCategoryAction,
  saveDistrictAction,
  saveFacilityAction,
  saveThresholdsAction,
} from "./actions";

export const metadata: Metadata = { title: "Kelola Kategori & Data Dasar" };

/**
 * Kelola Kategori & Data Dasar: kategori, kecamatan, fasilitas, dan ambang keramaian.
 * Header statis langsung tampil; data di-stream di dalam Suspense karena bergantung pada sesi.
 */
export default function MasterDataPage() {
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
        <MasterDataContent />
      </Suspense>
    </>
  );
}

async function MasterDataContent() {
  await requireWorkspaceSession("admin");

  let data: MasterData;
  try {
    data = await getMasterData();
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
        deleteCategory: deleteCategoryAction,
        saveDistrict: saveDistrictAction,
        deleteDistrict: deleteDistrictAction,
        saveFacility: saveFacilityAction,
        deleteFacility: deleteFacilityAction,
        saveThresholds: saveThresholdsAction,
      }}
    />
  );
}
