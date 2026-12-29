"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Card } from "@/components/ui/Card";
import FormDialog, { useDialogTarget } from "@/components/ui/FormDialog";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/States";
import { MAX_CAPTION_LENGTH, MAX_GALLERY_PHOTOS, validatePhotoFile } from "@/lib/pengusaha";
import { apiErrorMessage } from "@/services/backend";
import { deleteBusinessPhoto, uploadBusinessPhoto } from "@/services/pengusaha/photos";
import type { BusinessGalleryPhoto } from "@/types/pengusaha";
import GalleryPhotoCard from "./GalleryPhotoCard";
import UploadPhotoCard from "./UploadPhotoCard";

/**
 * Galeri Foto: unggah dan hapus langsung tersimpan di backend. Backend belum bisa mengubah
 * urutan atau keterangan foto usaha, jadi keterangan diisi sebelum mengunggah.
 */
export default function GaleriView({ businessName, initial }: { businessName: string; initial: BusinessGalleryPhoto[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [failure, setFailure] = useState("");
  const [problems, setProblems] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const deleteDialog = useDialogTarget<BusinessGalleryPhoto>();
  const full = items.length >= MAX_GALLERY_PHOTOS;

  const onFiles = async (files: File[]) => {
    if (files.length === 0) return;
    const failed: string[] = [];
    let current = items;
    setUploading(true);
    setProblems([]);
    setAnnouncement("");
    // Satu per satu agar urutannya sesuai pilihan
    for (const file of files) {
      const problem =
        validatePhotoFile(file) ??
        (current.length >= MAX_GALLERY_PHOTOS ? `${file.name}: dilewati, galeri maksimal ${MAX_GALLERY_PHOTOS} foto.` : null);
      if (problem) {
        failed.push(problem);
        continue;
      }
      try {
        const saved = await uploadBusinessPhoto(file, {
          caption: caption.trim() || undefined,
          sort_order: Math.min(1000, Math.max(-1, ...current.map((photo) => photo.sortOrder)) + 1),
        });
        current = [
          ...current,
          { id: String(saved.id), url: saved.url, caption: saved.caption ?? "", sortOrder: saved.sort_order },
        ];
        setItems(current);
      } catch (error) {
        failed.push(`${file.name}: ${apiErrorMessage(error, "gagal diunggah. Periksa koneksi lalu coba lagi.")}`);
      }
    }
    const added = current.length - items.length;
    setUploading(false);
    setProblems(failed);
    if (added > 0) {
      setCaption("");
      setAnnouncement(`${added} foto diunggah.`);
      router.refresh();
    }
  };

  const remove = async (photo: BusinessGalleryPhoto) => {
    setDeleting(true);
    setFailure("");
    setAnnouncement("");
    try {
      await deleteBusinessPhoto(photo.id);
      setItems((current) => current.filter((item) => item.id !== photo.id));
      setAnnouncement("Foto dihapus.");
      deleteDialog.hide();
      router.refresh();
    } catch (error) {
      setFailure(apiErrorMessage(error, "Foto gagal dihapus. Periksa koneksi lalu coba lagi."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <UploadPhotoCard
        samplePhoto={items[0] ?? null}
        onFiles={onFiles}
        problems={problems}
        pending={uploading}
        disabled={uploading || full}
      >
        <FormField
          id="galeri-keterangan"
          label="Keterangan foto (opsional)"
          hint="Dipakai untuk foto yang diunggah berikutnya. Keterangan tidak dapat diubah setelah foto diunggah."
          className="mt-4"
        >
          {(a11y) => (
            <input
              {...a11y}
              maxLength={MAX_CAPTION_LENGTH}
              value={caption}
              disabled={uploading || full}
              onChange={(event) => setCaption(event.target.value)}
              className={inputClasses({ className: "h-11" })}
            />
          )}
        </FormField>
      </UploadPhotoCard>

      <Card className="rounded-2xl p-4 sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight text-ink">Foto {businessName}</h2>
        <p className="mt-1 text-sm text-muted">
          {items.length} dari maksimal {MAX_GALLERY_PHOTOS} foto · Foto pertama menjadi foto utama
        </p>
        <p role="status" className="mt-3 text-sm font-medium text-success empty:hidden">
          {announcement}
        </p>

        {items.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((photo, index) => (
              <GalleryPhotoCard
                key={photo.id}
                photo={photo}
                index={index}
                disabled={uploading}
                onRemove={() => {
                  setFailure("");
                  deleteDialog.show(photo);
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-4"
            icon={<AdminIcon name="image" className="h-8 w-8" />}
            title="Belum ada foto di galeri"
            description="Unggah foto pertama melalui kartu di atas."
          />
        )}
      </Card>

      {deleteDialog.target && (
        <FormDialog
          key={deleteDialog.key}
          open={deleteDialog.open}
          onClose={deleteDialog.hide}
          title="Hapus foto ini?"
          description="Foto akan dihapus dari galeri usaha Anda. Tindakan ini tidak dapat dibatalkan."
          pending={deleting}
          pendingLabel="Menghapus…"
          failure={failure}
          submitLabel="Hapus foto"
          submitTone="danger"
          onSubmit={() => remove(deleteDialog.target!)}
        />
      )}
    </div>
  );
}
