"use client";

import type { DragEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import PhotoTile from "@/components/ui/PhotoTile";
import { EmptyState } from "@/components/ui/States";
import type { BusinessGalleryPhoto } from "@/types/pengusaha";
import { cn } from "@/utils/cn";
import { formatDateTimeWib } from "@/utils/format";

/**
 * Kartu "Susun galeri": counter, panduan, grid foto, dan aksi simpan/batal.
 * BELUM DIPASANG: backend belum punya endpoint untuk mengubah urutan foto usaha.
 */
export default function GalleryEditorCard({
  items,
  dirty,
  updatedAt,
  pending,
  error,
  feedback,
  draggable,
  draggingIndex,
  overIndex,
  onMove,
  onRemove,
  onSave,
  onCancel,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: {
  items: BusinessGalleryPhoto[];
  dirty: boolean;
  updatedAt: string;
  pending: boolean;
  error?: string;
  feedback?: string;
  draggable: boolean;
  draggingIndex: number | null;
  overIndex: number | null;
  onMove: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
  onSave: () => void;
  onCancel: () => void;
  onDragStart: (index: number, event: DragEvent<HTMLElement>) => void;
  onDragOver: (index: number, event: DragEvent<HTMLElement>) => void;
  onDrop: (index: number, event: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
}) {
  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Susun galeri</h2>
      <p className="mt-1 text-sm text-muted">
        {items.length} foto · {dirty ? "Ada perubahan belum disimpan" : "Urutan tampilan disimpan"}
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-1 text-xs leading-relaxed text-muted sm:text-sm">
        Seret pegangan <span className="font-mono text-ink" aria-hidden="true">::</span> atau gunakan Naikkan / Turunkan.
        Simpan setelah mengubah urutan. Foto urutan 1 menjadi foto utama.
      </p>

      {items.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((photo, index) => (
            <SortablePhotoCard
              key={photo.id}
              photo={photo}
              index={index}
              total={items.length}
              draggable={draggable}
              dragging={draggingIndex === index}
              over={overIndex === index && draggingIndex !== index}
              onMove={(delta) => onMove(index, delta)}
              onRemove={() => onRemove(index)}
              onDragStart={(event) => onDragStart(index, event)}
              onDragOver={(event) => onDragOver(index, event)}
              onDrop={(event) => onDrop(index, event)}
              onDragEnd={onDragEnd}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-4"
          icon={<AdminIcon name="image" className="h-8 w-8" />}
          title="Belum ada foto di galeri"
          description="Unggah foto pertama melalui kartu di atas, lalu atur urutannya di sini."
        />
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      {feedback && (
        <p role="status" className="mt-4 flex items-start gap-2 rounded-lg border border-success/20 bg-success-soft px-3 py-2 text-sm font-medium text-success">
          <AdminIcon name="tick" className="mt-0.5 h-4 w-4 shrink-0" />
          {feedback}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
        <Button onClick={onSave} disabled={pending} className="min-w-32">
          {pending ? (
            <>
              <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />
              Menyimpan…
            </>
          ) : (
            "Simpan urutan"
          )}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={pending}>
          Batalkan perubahan
        </Button>
        {updatedAt && (
          <p className="text-xs text-muted">Terakhir disimpan {formatDateTimeWib(updatedAt)}.</p>
        )}
      </div>
    </Card>
  );
}

/** Satu kartu foto galeri dengan pegangan seret dan kontrol urutan. */
function SortablePhotoCard({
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
        alt={photo.caption}
        fallbackLabel={photo.caption}
        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
        className="aspect-[4/3] w-full"
      />

      <div className="flex flex-1 flex-col p-3">
        <p className="text-sm font-medium text-ink">{photo.caption}</p>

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
