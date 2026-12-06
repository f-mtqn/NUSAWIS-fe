"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState, type ReactNode } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { MASTER_DATA_TABS, buildMasterDataSearch, parseMasterDataParams } from "@/lib/admin-master-data";
import type { MasterData, MasterDataTab } from "@/types/admin";
import { cn } from "@/utils/cn";
import CategorySection from "./CategorySection";
import DistrictSection from "./DistrictSection";
import FacilitySection from "./FacilitySection";
import MasterDataTabs, { panelId, tabId } from "./MasterDataTabs";
import ReferenceSummary from "./ReferenceSummary";
import ThresholdSection from "./ThresholdSection";
import type { ListControls, MasterDataActions, MasterDataRoutes, Notify } from "./types";

type ListTab = Exclude<MasterDataTab, "ambang">;
type ListState = { search: string; page: number };
type Feedback = { tone: "success" | "error"; text: string };

const EMPTY_LIST: ListState = { search: "", page: 1 };

/**
 * Orkestrator halaman Kelola Kategori & Data Dasar (klien).
 * - Tab aktif ada di URL (?tab=) → bisa dibagikan, tombol Kembali berfungsi.
 * - Pencarian & halaman per tab disimpan lokal lalu dicerminkan ke URL (?q=, ?halaman=).
 * - Semua panel tetap terpasang (hanya disembunyikan) sehingga draf tidak hilang saat pindah tab.
 * - Perubahan lewat Server Action yang menyegarkan data; komponen tidak tahu sumber datanya.
 */
export default function MasterDataView({
  data,
  actions,
  routes,
}: {
  data: MasterData;
  actions: MasterDataActions;
  routes: MasterDataRoutes;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const url = parseMasterDataParams(searchParams);
  const tab = url.tab;

  const [lists, setLists] = useState<Record<ListTab, ListState>>(() => {
    const initial = { kategori: EMPTY_LIST, kecamatan: EMPTY_LIST, fasilitas: EMPTY_LIST };
    return url.tab === "ambang" ? initial : { ...initial, [url.tab]: { search: url.search, page: url.page } };
  });

  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const notify: Notify = useCallback((next) => setFeedback(next), []);
  const onSaved = useCallback((text: string) => setFeedback({ tone: "success", text }), []);

  /* ---------- URL ---------- */
  const hrefFor = (t: MasterDataTab, list?: ListState) =>
    `${pathname}${buildMasterDataSearch({ tab: t, search: list?.search, page: list?.page, simulate: url.simulate })}`;
  const listOf = (t: MasterDataTab) => (t === "ambang" ? undefined : lists[t]);

  const selectTab = (next: MasterDataTab) => {
    if (next === tab) return;
    setFeedback(null);
    window.history.pushState(null, "", hrefFor(next, listOf(next)));
  };

  const selectTabFromSummary = (next: MasterDataTab) => {
    selectTab(next);
    document.getElementById(tabId(next))?.focus({ preventScroll: true });
    document.getElementById("data-dasar-tab")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const updateList = (t: ListTab, patch: Partial<ListState>) => {
    const next = { ...lists[t], ...patch };
    setLists((prev) => ({ ...prev, [t]: next }));
    window.history.replaceState(null, "", hrefFor(t, next));
  };

  const controlsFor = (t: ListTab): ListControls => ({
    ...lists[t],
    onSearchChange: (search) => updateList(t, { search, page: 1 }),
    onPageChange: (page) => {
      updateList(t, { page });
      document.getElementById(`${t}-judul`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    },
    hrefForPage: (page) => hrefFor(t, { ...lists[t], page }),
  });

  const tabs = MASTER_DATA_TABS.map((t) => ({
    id: t.id,
    label: t.label,
    count:
      t.id === "kategori"
        ? data.categories.length
        : t.id === "kecamatan"
          ? data.districts.length
          : t.id === "fasilitas"
            ? data.facilities.length
            : undefined,
  }));

  const panel = (id: MasterDataTab, children: ReactNode) => (
    <div
      role="tabpanel"
      id={panelId(id)}
      aria-labelledby={tabId(id)}
      hidden={tab !== id}
      tabIndex={-1}
      className="focus:outline-none"
    >
      {children}
    </div>
  );

  return (
    <div className="space-y-6">
      <div id="data-dasar-tab" className="scroll-mt-20">
        <MasterDataTabs tabs={tabs} active={tab} onChange={selectTab} />
      </div>

      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-3 rounded-lg px-4 py-3 text-sm",
            feedback.tone === "success" ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
          )}
        >
          <AdminIcon name={feedback.tone === "success" ? "tick" : "alert"} className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="flex-1 font-medium">{feedback.text}</p>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup pemberitahuan"
            className="-m-2 inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-black/5"
          >
            <AdminIcon name="close" className="h-4 w-4" />
          </button>
        </div>
      )}

      {panel(
        "kategori",
        <CategorySection
          categories={data.categories}
          totalDestinations={data.totalDestinations}
          controls={controlsFor("kategori")}
          routes={routes}
          save={actions.saveCategory}
          onSaved={onSaved}
        />
      )}
      {panel(
        "kecamatan",
        <DistrictSection
          districts={data.districts}
          bounds={data.regionBounds}
          controls={controlsFor("kecamatan")}
          routes={routes}
          save={actions.saveDistrict}
          onSaved={onSaved}
        />
      )}
      {panel(
        "fasilitas",
        <FacilitySection facilities={data.facilities} controls={controlsFor("fasilitas")} actions={actions} notify={notify} />
      )}
      {panel("ambang", <ThresholdSection thresholds={data.thresholds} save={actions.saveThresholds} notify={notify} />)}

      <ReferenceSummary
        districtCount={data.districts.length}
        facilityCount={data.facilities.length}
        inactiveFacilityCount={data.facilities.filter((f) => !f.active).length}
        thresholds={data.thresholds}
        hrefForTab={(t) => hrefFor(t, listOf(t))}
        onSelectTab={selectTabFromSummary}
      />
    </div>
  );
}
