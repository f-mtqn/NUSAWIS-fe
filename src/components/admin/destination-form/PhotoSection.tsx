"use client";

import { useEffect, useId, useRef, useState, type DragEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { fieldDomId } from "@/lib/admin-destination-form";
import type { PhotoRules } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatFileSize } from "@/utils/format";
import FormSection from "./FormSection";
import type { PhotoItem } from "./types";

const TYPE_LABELS: Record<string, string> = { "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WebP" };

export default function PhotoSection({
  photos,
  onChange,
  rules,
  error,
  disabled,
}: {
  photos: PhotoItem[];
  onChange: (photos: PhotoItem[]) => void;
  rules: PhotoRules;
  error?: string;
  disabled: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadButtonRef = useRef<HTMLButtonElement>(null);
  const hintId = useId();
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [confirmKey, setConfirmKey] = useState<string | null>(null);

  // Lepas object URL yang masih dipakai saat form ditutup
  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => p.objectUrl && URL.revokeObjectURL(p.url)), []);

  const typesLabel = rules.acceptedTypes.map((t) => TYPE_LABELS[t] ?? t).join("/");
  const remaining = rules.maxFiles - photos.length;
  const full = remaining <= 0;

  const addFiles = (files: File[]) => {
    if (files.length === 0) return;
    const problems: string[] = [];
    const accepted: PhotoItem[] = [];

    for (const file of files) {
      if (!rules.acceptedTypes.includes(file.type)) {
        problems.push(`${file.name}: format tidak didukung (gunakan ${typesLabel}).`);
      } else if (file.size > rules.maxBytes) {
        problems.push(`${file.name}: ${formatFileSize(file.size)}, melebihi batas ${formatFileSize(rules.maxBytes)}.`);
      } else if (accepted.length >= remaining) {
        problems.push(`${file.name}: dilewati, maksimal ${rules.maxFiles} foto.`);
      } else {
        accepted.push({
          // crypto.randomUUID tidak tersedia di konteks non-HTTPS (mis. akses dev via IP LAN)
          key: `baru-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
          url: URL.createObjectURL(file),
          objectUrl: true,
          label: file.name,
          file,
          sizeBytes: file.size,
          mimeType: file.type,
          isCover: false,
        });
      }
    }

    const next = [...photos, ...accepted];
    if (accepted.length > 0 && !next.some((p) => p.isCover)) next[0] = { ...next[0], isCover: true };
    if (accepted.length > 0) onChange(next);
    setRejected(problems);
    setAnnouncement(
      accepted.length > 0
        ? `${accepted.length} foto ditambahkan.${problems.length ? ` ${problems.length} berkas ditolak.` : ""}`
        : `${problems.length} berkas ditolak.`
    );
  };

  const remove = (photo: PhotoItem) => {
    if (photo.objectUrl) URL.revokeObjectURL(photo.url);
    let next = photos.filter((p) => p.key !== photo.key);
    if (photo.isCover && next.length > 0) next = next.map((p, i) => ({ ...p, isCover: i === 0 }));
    onChange(next);
    setConfirmKey(null);
    setRejected([]);
    setAnnouncement(`${photo.label} dihapus.${photo.isCover && next.length ? ` ${next[0].label} menjadi sampul.` : ""}`);
    uploadButtonRef.current?.focus();
  };

  const makeCover = (photo: PhotoItem) => {
    onChange(photos.map((p) => ({ ...p, isCover: p.key === photo.key })));
    setAnnouncement(`${photo.label} dijadikan foto sampul.`);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled || full) return;
    addFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <FormSection
      id="foto"
      step={5}
      title="Foto destinasi"
      description={`Maksimal ${rules.maxFiles} foto, ${formatFileSize(rules.maxBytes)} per foto · ${typesLabel}. Foto sampul tampil pertama.`}
    >
      <div
        id={fieldDomId("photos")}
        tabIndex={-1}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !full) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "rounded-lg focus:outline-none",
          dragging && "ring-2 ring-primary ring-offset-2"
        )}
      >
        {photos.length === 0 ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            aria-describedby={hintId}
            className={cn(
              "flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-10 text-center transition-colors",
              "hover:border-primary hover:bg-primary-soft disabled:pointer-events-none disabled:opacity-50",
              error ? "border-danger/50 bg-danger-soft" : dragging ? "border-primary bg-primary-soft" : "border-line bg-surface"
            )}
          >
            <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-white text-primary shadow-sm">
              <AdminIcon name="plus" className="h-6 w-6" />
            </span>
            <span className="text-sm font-medium text-ink">Belum ada foto · klik untuk memilih berkas</span>
            <span className="text-xs text-muted">atau seret foto ke area ini</span>
          </button>
        ) : (
          <ul aria-label="Foto terunggah" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <li key={photo.key} className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="relative aspect-[4/3] bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau blob:/data: lokal */}
                  <img src={photo.url} alt={photo.label} className="h-full w-full object-cover" />
                  {photo.isCover && (
                    <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white shadow">
                      Sampul
                    </span>
                  )}
                  {!photo.id && (
                    <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-ink shadow">
                      Baru
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-2.5">
                  <p className="min-w-0 text-xs">
                    <span className="block truncate font-medium text-ink" title={photo.label}>
                      {photo.label}
                    </span>
                    <span className="text-muted">{photo.file ? formatFileSize(photo.sizeBytes) : "Tersimpan"}</span>
                  </p>
                  {confirmKey === photo.key ? (
                    <div className="mt-auto flex flex-col gap-1.5" role="group" aria-label={`Konfirmasi hapus ${photo.label}`}>
                      <span className="text-xs font-medium text-danger">Hapus foto ini?</span>
                      <div className="flex gap-1.5">
                        <Button size="sm" onClick={() => remove(photo)} className="flex-1 bg-danger hover:bg-danger/90 active:bg-danger" autoFocus>
                          Hapus
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setConfirmKey(null)} className="flex-1">
                          Batal
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-auto flex flex-wrap gap-1.5">
                      {!photo.isCover && (
                        <Button size="sm" variant="outline" disabled={disabled} onClick={() => makeCover(photo)} className="flex-1 px-2 text-xs">
                          Jadikan sampul
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={disabled}
                        onClick={() => setConfirmKey(photo.key)}
                        aria-label={`Hapus foto ${photo.label}`}
                        className="flex-1 px-2 text-xs hover:border-danger hover:text-danger"
                      >
                        Hapus foto
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={rules.acceptedTypes.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          addFiles(Array.from(e.target.files ?? []));
          e.target.value = ""; // izinkan memilih berkas yang sama lagi
        }}
      />

      {error && (
        <p className="flex items-start gap-1.5 text-sm font-medium text-danger">
          <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      {rejected.length > 0 && (
        <div role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          <p className="font-medium">Sebagian berkas tidak ditambahkan:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
            {rejected.map((r) => (
              <li key={r} className="break-words">
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button ref={uploadButtonRef} variant="outline" disabled={disabled || full} onClick={() => inputRef.current?.click()} aria-describedby={hintId}>
          <AdminIcon name="plus" className="h-4 w-4" />
          Pilih foto
        </Button>
        <p id={hintId} className="text-xs text-muted">
          {full
            ? `Batas ${rules.maxFiles} foto tercapai. Hapus foto untuk menggantinya.`
            : `${photos.length}/${rules.maxFiles} foto · bisa pilih beberapa sekaligus. Diunggah saat destinasi disimpan.`}
        </p>
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </FormSection>
  );
}
