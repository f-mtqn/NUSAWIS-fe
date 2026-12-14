"use client";

import type { DragEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import PhotoTile from "@/components/ui/PhotoTile";
import type { BusinessGalleryPhoto } from "@/types/pengusaha";
import { cn } from "@/utils/cn";

/** Satu kartu foto galeri dengan pegangan seret dan kontrol urutan. */
export default function GalleryPhotoCard({
  photo,
  index,
  total,
  draggable,
  dragging,
  over,
  onMove,
  onRemove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: {
  photo: BusinessGalleryPhoto;
  index: number;
  total: number;
  draggable: boolean;
  dragging: boolean;
  over: boolean;
  onMove: (delta: number) => void;
  onRemove: () => void;
  onDragStart: (event: DragEvent<HTMLElement>) => void;
  onDragOver: (event: DragEvent<HTMLElement>) => void;
  onDrop: (event: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
}) {
  const isMain = index === 0;

  return (
    <article
      aria-label={`Foto urutan ${index + 1}: ${photo.caption}`}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border bg-white transition-all",
        over ? "border-primary ring-2 ring-primary" : "border-slate-200",
        dragging && "opacity-60"
      )}
    >
      <div className="flex items-center gap-1.5 border-b border-slate-100 px-3 py-2">
        <span
          draggable={draggable}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          title="Seret untuk mengubah urutan"
          aria-hidden="true"
          className={cn(
            "inline-flex h-8 w-6 shrink-0 items-center justify-center rounded text-slate-400",
            draggable ? "cursor-grab active:cursor-grabbing" : "hidden lg:inline-flex"
          )}
        >
          <AdminIcon name="grip" className="h-4 w-4" />
        </span>
        <span className="text-xs font-medium text-muted">Urutan {index + 1}</span>
        {isMain && (
          <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary-strong">
            Foto utama
          </span>
        )}
      </div>

      <PhotoTile
        src={photo.url}
        alt={photo.alt}
        fallbackLabel={photo.caption}
        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
        className="aspect-[4/3] w-full"
      />

      <div className="flex flex-1 flex-col p-3">
        <p className="text-sm font-medium text-ink">{photo.caption}</p>
        <p className="mt-0.5 truncate text-[11px] text-muted">{photo.fileName}</p>

        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label={`Naikkan ${photo.caption}`}
            className="min-h-11 px-2.5 text-xs lg:min-h-9"
          >
            <AdminIcon name="arrowUp" className="h-3.5 w-3.5" />
            Naikkan
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label={`Turunkan ${photo.caption}`}
            className="min-h-11 px-2.5 text-xs lg:min-h-9"
          >
            <AdminIcon name="arrowDown" className="h-3.5 w-3.5" />
            Turunkan
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onRemove}
            aria-label={`Hapus foto ${photo.caption}`}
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
