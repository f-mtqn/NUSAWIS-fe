import { CATEGORY_ATTRIBUTES } from "@/lib/category-attributes";
import { apiGet, apiSend, toOption } from "@/services/backend";
import type { CrowdThresholds, CrowdThresholdsInput, MasterData, MasterNameInput } from "@/types/admin";
import type {
  BackendCategoryCount,
  BackendCrowdThresholds,
  BackendDistrictCount,
  BackendNamed,
} from "@/types/backend";

export const CROWD_THRESHOLDS_PATH = "/settings/crowd-thresholds";

/** Backend menyimpan rasio (0,40); layar memakai persen (40). */
export const toThresholds = (t: BackendCrowdThresholds): CrowdThresholds => ({
  quietBelow: Math.round(t.sedang * 100),
  busyAbove: Math.round(t.ramai * 100),
});

export async function getMasterData(): Promise<MasterData> {
  const [categories, districts, facilities, thresholds] = await Promise.all([
    apiGet<BackendCategoryCount[]>("/categories"),
    apiGet<BackendDistrictCount[]>("/districts"),
    apiGet<BackendNamed[]>("/facilities"),
    apiGet<BackendCrowdThresholds>(CROWD_THRESHOLDS_PATH),
  ]);
  return {
    categories: categories.map((c) => ({
      ...toOption(c),
      slug: c.slug,
      usageCount: c.destination_count,
      attributeLabels: (CATEGORY_ATTRIBUTES[c.slug] ?? []).map((f) => f.label),
    })),
    districts: districts.map((d) => ({ ...toOption(d), usageCount: d.destination_count })),
    facilities: facilities.map(toOption),
    thresholds: toThresholds(thresholds),
  };
}

type NamedResource = "categories" | "districts" | "facilities";

const rename = (resource: NamedResource) => async (id: string, input: MasterNameInput) => {
  await apiSend(`/${resource}/${encodeURIComponent(id)}`, "PATCH", { name: input.name });
};

export const updateCategory = rename("categories");
export const updateDistrict = rename("districts");
export const updateFacility = rename("facilities");

export async function createFacility(input: MasterNameInput): Promise<{ id: string }> {
  const created = await apiSend<BackendNamed>("/facilities", "POST", { name: input.name });
  return { id: String(created.id) };
}

export async function deleteFacility(id: string): Promise<void> {
  await apiSend(`/facilities/${encodeURIComponent(id)}`, "DELETE");
}

export async function updateCrowdThresholds({ quietBelow, busyAbove }: CrowdThresholdsInput): Promise<void> {
  await apiSend(CROWD_THRESHOLDS_PATH, "PUT", { sedang: quietBelow / 100, ramai: busyAbove / 100 });
}
