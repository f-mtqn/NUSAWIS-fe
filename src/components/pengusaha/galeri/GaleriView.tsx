"use client";

import { useState, type DragEvent } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  MAX_GALLERY_PHOTOS,
  isGalleryDirty,
  moveBy,
  moveItem,
  validatePhotoFile,
} from "@/lib/pengusaha";
import type {
  BusinessGalleryData,
  BusinessGalleryPhoto,
  BusinessProfile,
  SaveBusinessGalleryResult,
} from "@/types/pengusaha";
import GalleryEditorCard from "./GalleryEditorCard";
import UploadPhotoCard from "./UploadPhotoCard";

/**
 * Halaman Galeri Foto. Semua perubahan (unggah, hapus, urutan) berupa draft
 * sampai "Simpan urutan". Foto baru memakai object URL yang dibiarkan hidup
 * selama dokumen agar tetap tampil setelah navigasi antarhalaman dashboard.
 */
export default function GaleriView({
  business,
  initial,
  save,
}: {
  business: BusinessProfile;
  initial: BusinessGalleryData;
  save: (items: BusinessGalleryPhoto[]) => Promise<SaveBusinessGalleryResult>;
}) {
  const [items, setItems] = useState<BusinessGalleryPhoto[]>(initial.items);
  const [savedItems, setSavedItems] = useState<BusinessGalleryPhoto[]>(initial.items);
  const [updatedAt, setUpdatedAt] = useState(initial.updatedAt);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [problems, setProblems] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const draggable = useMediaQuery("(min-width: 1024px)");
  const dirty = isGalleryDirty(items, savedItems);

  const onFiles = (files: File[]) => {
    if (files.length === 0) return;

    const room = Math.max(0, MAX_GALLERY_PHOTOS - items.length);
    const accepted: BusinessGalleryPhoto[] = [];
    const nextProblems: string[] = [];

    for (const file of files) {
      const problem = validatePhotoFile(file);
      if (problem) {
        nextProblems.push(problem);
        continue;
      }
      if (accepted.length >= room) {
        nextProblems.push(`${file.name}: dilewati, maksimal ${MAX_GALLERY_PHOTOS} foto.`);
        continue;
      }
      const number = items.length + accepted.length + 1;
      accepted.push({
        id: `gal-baru-${Date.now().toString(36)}-${accepted.length}`,
        url: URL.createObjectURL(file),
        alt: `Foto ${business.name}`,
        caption: `Foto baru ${number}`,
        fileName: file.name,
        sizeBytes: file.size,
        mimeType: file.type,
      });
    }

    if (accepted.length > 0) {
      setItems((current) => [...current, ...accepted]);
      setFeedback("");
      setError("");
    }
    setProblems(nextProblems);
    setAnnouncement(
      accepted.length > 0
        ? `${accepted.length} foto ditambahkan.${nextProblems.length ? ` ${nextProblems.length} berkas ditolak.` : ""}`
        : `${nextProblems.length} berkas ditolak.`
    );
  };

  const move = (index: number, delta: number) => {
    const next = moveBy(items, index, delta);
    if (next === items) return;
    setItems(next);
    setFeedback("");
    setError("");
    setAnnouncement(`${items[index].caption} dipindah ke urutan ${index + delta + 1}.`);
  };

  const remove = (index: number) => {
    const removed = items[index];
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setFeedback("");
    setError("");
    setAnnouncement(`${removed.caption} dihapus dari galeri.`);
  };

  const reorder = (from: number, to: number) => {
    const next = moveItem(items, from, to);
    if (next === items) return;
    setItems(next);
    setFeedback("");
    setError("");
    setAnnouncement(`${items[from].caption} dipindah ke urutan ${to + 1}.`);
  };

  const onDragStart = (index: number, event: DragEvent<HTMLElement>) => {
    event.dataTransfer.effectAllowed = "move";
    setDraggingIndex(index);
  };

  const onDragOver = (index: number, event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    if (draggingIndex !== null && draggingIndex !== index) setOverIndex(index);
  };

  const onDrop = (index: number, event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    if (draggingIndex !== null) reorder(draggingIndex, index);
    setDraggingIndex(null);
    setOverIndex(null);
  };

  const onDragEnd = () => {
    setDraggingIndex(null);
    setOverIndex(null);
  };

  const saveOrder = async () => {
    setPending(true);
    setError("");
    setFeedback("");
    try {
      const result = await save(items);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setItems(result.items);
      setSavedItems(result.items);
      setUpdatedAt(result.updatedAt);
      setProblems([]);
      setAnnouncement("");
      setFeedback("Urutan galeri tersimpan.");
    } catch {
      setError("Galeri gagal disimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setPending(false);
    }
  };

  const cancel = () => {
    if (!dirty) {
      setFeedback("Tidak ada perubahan untuk dibatalkan.");
      setError("");
      return;
    }
    setItems(savedItems.map((photo) => ({ ...photo })));
    setProblems([]);
    setAnnouncement("");
    setError("");
    setFeedback("Perubahan urutan dibatalkan.");
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <UploadPhotoCard
        samplePhoto={items[0] ?? savedItems[0] ?? null}
        onFiles={onFiles}
        problems={problems}
        announcement={announcement}
        disabled={pending}
      />

      <GalleryEditorCard
        items={items}
        dirty={dirty}
        updatedAt={updatedAt}
        pending={pending}
        error={error || undefined}
        feedback={feedback || undefined}
        draggable={draggable}
        draggingIndex={draggingIndex}
        overIndex={overIndex}
        onMove={move}
        onRemove={remove}
        onSave={saveOrder}
        onCancel={cancel}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
      />
    </div>
  );
}
