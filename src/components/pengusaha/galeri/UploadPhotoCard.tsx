"use client";

import { useRef, useState, type DragEvent, type ReactNode } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import PhotoTile from "@/components/ui/PhotoTile";
import type { BusinessGalleryPhoto } from "@/types/pengusaha";
import { ACCEPTED_PHOTO_ATTR, PHOTO_TYPE_LABEL } from "@/lib/pengusaha";
import { cn } from "@/utils/cn";

/** Kartu unggah foto: dropzone + tombol pilih berkas. */
export default function UploadPhotoCard({
  samplePhoto,
  onFiles,
  problems,
  pending,
  disabled,
  children,
}: {
  samplePhoto: BusinessGalleryPhoto | null;
  onFiles: (files: File[]) => void;
  problems: string[];
  pending?: boolean;
  disabled?: boolean;
  /** Isian tambahan di bawah area unggah, mis. keterangan foto */
  children?: ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    onFiles(Array.from(event.dataTransfer.files));
  };

  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Unggah foto</h2>
      <p className="mt-1 text-sm text-muted">Tarik berkas ke area ini atau pilih dari perangkat.</p>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative mt-4 overflow-hidden rounded-xl border-2 border-dashed transition-colors",
          dragging ? "border-primary bg-primary-soft" : "border-slate-300 bg-surface",
          disabled && "opacity-60"
        )}
      >
        {samplePhoto && (
          <div aria-hidden="true" className="absolute inset-0">
            <PhotoTile
              src={samplePhoto.url}
              alt=""
              fallbackLabel=""
              sizes="(max-width: 1024px) 100vw, 900px"
              className="h-full w-full"
              imageClassName="opacity-20"
            />
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/60"
        />
        <div className="relative z-10 flex min-h-40 flex-col items-center justify-center gap-2 px-4 py-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-primary shadow-sm">
            <AdminIcon name="upload" className="h-6 w-6" />
          </span>
          <p className="text-sm font-medium text-ink">Lepaskan foto di sini</p>
          <p className="text-xs text-muted">atau gunakan tombol Pilih foto di bawah.</p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_PHOTO_ATTR}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />

      {children}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button onClick={() => inputRef.current?.click()} disabled={disabled}>
          <AdminIcon name={pending ? "refresh" : "plus"} className={cn("h-4 w-4", pending && "animate-spin")} />
          {pending ? "Mengunggah…" : "Pilih foto"}
        </Button>
        <p className="text-xs text-muted">Maksimal 2 MB per foto · {PHOTO_TYPE_LABEL}</p>
      </div>

      {problems.length > 0 && (
        <div role="alert" className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          <p className="font-medium">Sebagian berkas tidak diunggah:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
            {problems.map((problem) => (
              <li key={problem} className="break-words">
                {problem}
              </li>
            ))}
          </ul>
        </div>
      )}

    </Card>
  );
}
