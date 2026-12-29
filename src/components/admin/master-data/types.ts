import type { CrowdThresholdsInput, MasterDataMutationResult, MasterNameInput } from "@/types/admin";

export interface MasterDataActions {
  saveCategory: (request: { id?: string; input: MasterNameInput }) => Promise<MasterDataMutationResult>;
  deleteCategory: (request: { id: string }) => Promise<MasterDataMutationResult>;
  saveDistrict: (request: { id?: string; input: MasterNameInput }) => Promise<MasterDataMutationResult>;
  deleteDistrict: (request: { id: string }) => Promise<MasterDataMutationResult>;
  saveFacility: (request: { id?: string; input: MasterNameInput }) => Promise<MasterDataMutationResult>;
  deleteFacility: (request: { id: string }) => Promise<MasterDataMutationResult>;
  saveThresholds: (request: { input: CrowdThresholdsInput }) => Promise<MasterDataMutationResult>;
}

export interface MasterDataRoutes {
  destinations: string;
}

export interface ListControls {
  search: string;
  page: number;
  onSearchChange: (search: string) => void;
  onPageChange: (page: number) => void;
  hrefForPage: (page: number) => string;
}

export type Notify = (feedback: { tone: "success" | "error"; text: string }) => void;
