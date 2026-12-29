import type { DestinationFormValues } from "@/lib/admin-destination-form";

/** Ikatan state form yang diteruskan orkestrator ke setiap bagian form. */
export interface FormBindings {
  values: DestinationFormValues;
  setValue: <K extends keyof DestinationFormValues>(key: K, value: DestinationFormValues[K]) => void;
  /** Error yang SUDAH boleh ditampilkan (field disentuh atau form pernah dikirim) */
  errorFor: (key: string) => string | undefined;
  /** Tandai field disentuh (dipanggil saat blur) */
  touch: (key: string) => void;
  disabled: boolean;
}

export type SectionId = "informasi" | "lokasi" | "operasional" | "atribut" | "foto" | "status";

/** Item foto di sisi klien: foto lama (punya id) atau berkas baru (punya file). */
export interface PhotoItem {
  /** Kunci React stabil */
  key: string;
  id?: string;
  url: string;
  /** Nama berkas baru atau keterangan foto tersimpan */
  label: string;
  /** Berkas yang belum diunggah; kosong untuk foto tersimpan */
  file?: File;
  /** 0 untuk foto tersimpan (ukurannya tidak dikirim backend) */
  sizeBytes: number;
  mimeType: string;
  isCover: boolean;
  /** Object URL yang harus di-revoke saat dihapus */
  objectUrl?: boolean;
}
