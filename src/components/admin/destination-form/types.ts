import type { DestinationFormValues } from "@/lib/admin-destination-form";

export interface FormBindings {
  values: DestinationFormValues;
  setValue: <K extends keyof DestinationFormValues>(key: K, value: DestinationFormValues[K]) => void;
  errorFor: (key: string) => string | undefined;
  touch: (key: string) => void;
  disabled: boolean;
}

export type SectionId = "informasi" | "lokasi" | "operasional" | "atribut" | "foto" | "status";

export interface PhotoItem {
  key: string;
  id?: string;
  url: string;
  label: string;
  file?: File;
  sizeBytes: number;
  mimeType: string;
  isCover: boolean;
  objectUrl?: boolean;
}
