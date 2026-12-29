import type { CrowdThresholdsInput, MasterDataMutationResult, MasterNameInput } from "@/types/admin";

/** Server Action yang disuntikkan halaman; komponen tidak tahu implementasinya. */
export interface MasterDataActions {
  /** save*: tanpa id = tambah */
  saveCategory: (request: { id?: string; input: MasterNameInput }) => Promise<MasterDataMutationResult>;
  deleteCategory: (request: { id: string }) => Promise<MasterDataMutationResult>;
  saveDistrict: (request: { id?: string; input: MasterNameInput }) => Promise<MasterDataMutationResult>;
  deleteDistrict: (request: { id: string }) => Promise<MasterDataMutationResult>;
  saveFacility: (request: { id?: string; input: MasterNameInput }) => Promise<MasterDataMutationResult>;
  deleteFacility: (request: { id: string }) => Promise<MasterDataMutationResult>;
  saveThresholds: (request: { input: CrowdThresholdsInput }) => Promise<MasterDataMutationResult>;
}

export interface MasterDataRoutes {
  /** Kelola Destinasi; disaring lewat ?kategori= / ?kecamatan= */
  destinations: string;
}

/** Pencarian & halaman milik satu tab daftar */
export interface ListControls {
  search: string;
  page: number;
  onSearchChange: (search: string) => void;
  onPageChange: (page: number) => void;
  hrefForPage: (page: number) => string;
}

export type Notify = (feedback: { tone: "success" | "error"; text: string }) => void;
