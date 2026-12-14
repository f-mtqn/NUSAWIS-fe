"use client";

import type { DragEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { BusinessGalleryPhoto } from "@/types/pengusaha";
import { formatDateTimeWib } from "@/utils/format";
import GalleryPhotoCard from "./GalleryPhotoCard";

/** Kartu "Susun galeri": counter, panduan, grid foto, dan aksi simpan/batal. */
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
            <GalleryPhotoCard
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
