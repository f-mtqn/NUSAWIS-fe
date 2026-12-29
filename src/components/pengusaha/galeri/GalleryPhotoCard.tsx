"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import PhotoTile from "@/components/ui/PhotoTile";
import type { BusinessGalleryPhoto } from "@/types/pengusaha";

/** Satu foto galeri: urutan, penanda foto utama, keterangan, dan tombol hapus. */
export default function GalleryPhotoCard({
  photo,
  index,
  disabled,
  onRemove,
}: {
  photo: BusinessGalleryPhoto;
  index: number;
  disabled?: boolean;
  onRemove: () => void;
}) {
  const label = photo.caption || `Foto ${index + 1}`;
  return (
    <article
      aria-label={`Foto urutan ${index + 1}: ${label}`}
      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <div className="flex items-center gap-1.5 border-b border-slate-100 px-3 py-2">
        <span className="text-xs font-medium text-muted">Urutan {index + 1}</span>
        {index === 0 && (
          <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary-strong">
            Foto utama
          </span>
        )}
      </div>

      <PhotoTile
        src={photo.url}
        alt={label}
        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
        className="aspect-[4/3] w-full"
      />

      <div className="flex flex-1 flex-col p-3">
        <p className="break-words text-sm font-medium text-ink">{label}</p>
        <div className="mt-auto pt-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onRemove}
            disabled={disabled}
            aria-label={`Hapus ${label}`}
            className="min-h-11 px-2.5 text-xs hover:border-danger hover:text-danger lg:min-h-9"
          >
            <AdminIcon name="trash" className="h-3.5 w-3.5" />
            Hapus foto
          </Button>
        </div>
      </div>
    </article>
  );
}
