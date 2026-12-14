"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import PhotoTile from "@/components/pengelola/shared/PhotoTile";
import type { DestinationPhotoSlot } from "@/types/pengelola";
import { cn } from "@/utils/cn";
import { formatFileSize } from "@/utils/format";

const MAX_PHOTOS = 4;
const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const GALLERY_SLOTS = 3;

/**
 * Galeri foto destinasi. Foto contoh memakai Unsplash dengan cadangan gradien;
 * berkas yang dipilih pengguna hanya menjadi pratinjau sesi (object URL) karena
 * rancangan ini tidak memiliki endpoint unggah.
 */
export default function PhotoGalleryCard({
  destinationName,
  initialPhotos,
}: {
  destinationName: string;
  initialPhotos: DestinationPhotoSlot[];
}) {
  const [photos, setPhotos] = useState<DestinationPhotoSlot[]>(initialPhotos.slice(0, MAX_PHOTOS));
  const [selectedId, setSelectedId] = useState<string | null>(initialPhotos[0]?.id ?? null);
  const [problems, setProblems] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrls = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const revoke = (url: string) => {
    if (objectUrls.current.has(url)) {
      URL.revokeObjectURL(url);
      objectUrls.current.delete(url);
    }
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ACCEPTED.includes(file.type)) {
      setProblems([`${file.name}: format tidak didukung (gunakan JPG/PNG/WebP).`]);
      return;
    }
    if (file.size > MAX_BYTES) {
      setProblems([`${file.name}: ${formatFileSize(file.size)}, melebihi batas 2 MB.`]);
      return;
    }

    const url = URL.createObjectURL(file);
    const selectedIndex = photos.findIndex((photo) => photo.id === selectedId);

    if (selectedIndex >= 0) {
      revoke(photos[selectedIndex].url);
      objectUrls.current.add(url);
      setPhotos((current) =>
        current.map((photo, index) =>
          index === selectedIndex ? { ...photo, url, fileName: file.name } : photo
        )
      );
      setAnnouncement(`${file.name} menggantikan ${photos[selectedIndex].caption}.`);
      setProblems([]);
      return;
    }

    if (photos.length >= MAX_PHOTOS) {
      URL.revokeObjectURL(url);
      setProblems([`Maksimal ${MAX_PHOTOS} foto. Pilih foto yang ingin diganti terlebih dahulu.`]);
      return;
    }

    const id = `foto-baru-${Date.now().toString(36)}`;
    objectUrls.current.add(url);
    setPhotos((current) => [...current, { id, url, caption: "Foto baru", fileName: file.name }]);
    setSelectedId(id);
    setAnnouncement(`${file.name} ditambahkan.`);
    setProblems([]);
  };

  const removeSelected = () => {
    const index = photos.findIndex((photo) => photo.id === selectedId);
    if (index < 0) return;

    const removed = photos[index];
    revoke(removed.url);
    const next = photos
      .filter((photo) => photo.id !== selectedId)
      .map((photo, i) => (i === 0 ? { ...photo, caption: `Foto utama ${destinationName}` } : photo));
    setPhotos(next);
    setSelectedId(next[0]?.id ?? null);
    setProblems([]);
    setAnnouncement(`${removed.fileName} dihapus.${next.length ? ` ${next[0].caption} menjadi foto utama.` : ""}`);
  };

  const main = photos[0];
  const gallery = photos.slice(1);

  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Foto destinasi</h2>

      <div className="mt-4 space-y-3">
        {main ? (
          <PhotoChoice
            photo={main}
            selected={selectedId === main.id}
            onSelect={() => setSelectedId(main.id)}
            className="aspect-[16/8] w-full sm:aspect-[16/5]"
            sizes="(max-width: 1024px) 100vw, 900px"
            priority
          />
        ) : (
          <EmptySlot
            label="Belum ada foto utama"
            className="aspect-[16/8] w-full sm:aspect-[16/5]"
          />
        )}

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {Array.from({ length: GALLERY_SLOTS }, (_, index) => {
            const photo = gallery[index];
            return photo ? (
              <PhotoChoice
                key={photo.id}
                photo={photo}
                selected={selectedId === photo.id}
                onSelect={() => setSelectedId(photo.id)}
                className="aspect-[4/3]"
                sizes="(max-width: 640px) 33vw, 260px"
              />
            ) : (
              <EmptySlot key={`slot-${index}`} label="Slot foto" className="aspect-[4/3]" />
            );
          })}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={onFile}
      />

      <p className="mt-4 text-xs text-muted">{photos.length} foto tersimpan</p>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => inputRef.current?.click()}>
          <AdminIcon name="plus" className="h-4 w-4" />
          Pilih / ganti foto
        </Button>
        <Button
          variant="outline"
          onClick={removeSelected}
          disabled={!selectedId}
          className="hover:border-danger hover:text-danger"
        >
          Hapus foto terpilih
        </Button>
      </div>

      <p className="mt-3 text-xs text-muted">Maksimal 2 MB per foto · JPG/PNG/WebP</p>

      {problems.length > 0 && (
        <div role="alert" className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          <p className="font-medium">Foto tidak dapat ditambahkan:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
            {problems.map((problem) => (
              <li key={problem} className="break-words">
                {problem}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </Card>
  );
}

function PhotoChoice({
  photo,
  selected,
  onSelect,
  className,
  sizes,
  priority,
}: {
  photo: DestinationPhotoSlot;
  selected: boolean;
  onSelect: () => void;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Pilih ${photo.caption}`}
      className={cn(
        "group relative overflow-hidden rounded-xl border text-left transition-all",
        selected
          ? "border-primary ring-2 ring-primary ring-offset-2"
          : "border-slate-200 hover:border-primary/50",
        className
      )}
    >
      <PhotoTile
        src={photo.url}
        alt={photo.caption}
        fallbackLabel={photo.caption}
        sizes={sizes}
        priority={priority}
        className="absolute inset-0"
        imageClassName="transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent px-2.5 pb-2 pt-8 text-[11px] font-medium leading-snug text-white sm:px-3 sm:text-xs">
        {photo.caption}
      </span>
      {selected && (
        <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-white shadow">
          Dipilih
        </span>
      )}
    </button>
  );
}

function EmptySlot({ label, className }: { label: string; className?: string }) {
  return (
    <div
      className={cn(
        "grid place-items-center rounded-xl border border-dashed border-slate-300 bg-surface text-center text-muted",
        className
      )}
    >
      <span className="flex flex-col items-center gap-1 px-2">
        <AdminIcon name="image" className="h-6 w-6" />
        <span className="text-[11px] font-medium leading-snug">{label}</span>
      </span>
    </div>
  );
}
