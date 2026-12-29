"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import FormDialog, { useDialogTarget } from "@/components/ui/FormDialog";
import PhotoTile from "@/components/ui/PhotoTile";
import { DESTINATION_PHOTO_RULES } from "@/lib/admin-destination-form";
import { apiErrorMessage } from "@/services/backend";
import { deleteDestinationPhoto, updateDestinationPhoto, uploadDestinationPhoto } from "@/services/destination-photos";
import type { ManagedPhoto } from "@/types/pengelola";
import { cn } from "@/utils/cn";
import { formatFileSize } from "@/utils/format";

const { maxFiles, maxBytes, acceptedTypes } = DESTINATION_PHOTO_RULES;

/** Galeri foto destinasi. Tambah, hapus, dan ganti foto utama langsung tersimpan di backend. */
export default function PhotoGalleryCard({
  destinationId,
  destinationName,
  initialPhotos,
}: {
  destinationId: string;
  destinationName: string;
  initialPhotos: ManagedPhoto[];
}) {
  const router = useRouter();
  const [photos, setPhotos] = useState(initialPhotos);
  const [selectedId, setSelectedId] = useState<string | null>(initialPhotos[0]?.id ?? null);
  const [problems, setProblems] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState<"upload" | "delete" | "main" | null>(null);
  const deleteDialog = useDialogTarget<ManagedPhoto>();
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = photos.find((photo) => photo.id === selectedId);
  const describe = (photo: ManagedPhoto) =>
    photo.caption || (photos[0]?.id === photo.id ? `Foto utama ${destinationName}` : `Foto ${photos.indexOf(photo) + 1} ${destinationName}`);

  const onFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    if (files.length === 0) return;

    const failed: string[] = [];
    let current = photos;
    setBusy("upload");
    setProblems([]);
    setFeedback("");
    // Satu per satu agar urutannya sesuai pilihan
    for (const file of files) {
      if (!acceptedTypes.includes(file.type)) failed.push(`${file.name}: format tidak didukung (gunakan JPG/PNG/WebP).`);
      else if (file.size > maxBytes) failed.push(`${file.name}: ${formatFileSize(file.size)}, melebihi batas ${formatFileSize(maxBytes)}.`);
      else if (current.length >= maxFiles) failed.push(`${file.name}: galeri sudah berisi ${maxFiles} foto.`);
      else {
        try {
          const saved = await uploadDestinationPhoto(destinationId, file);
          current = [...current, { id: String(saved.id), url: saved.url, caption: saved.caption ?? "" }];
          setPhotos(current);
        } catch (error) {
          failed.push(`${file.name}: ${apiErrorMessage(error, "gagal diunggah. Periksa koneksi lalu coba lagi.")}`);
        }
      }
    }
    const added = current.length - photos.length;
    setBusy(null);
    setProblems(failed);
    if (added > 0) {
      setSelectedId(current[current.length - 1].id);
      setFeedback(`${added} foto ditambahkan.`);
      router.refresh();
    }
  };

  const makeMain = async () => {
    if (!selected) return;
    setBusy("main");
    setProblems([]);
    setFeedback("");
    try {
      await updateDestinationPhoto(destinationId, selected.id, { sort_order: 0 });
      setPhotos([selected, ...photos.filter((photo) => photo.id !== selected.id)]);
      setFeedback("Foto utama diganti.");
      router.refresh();
    } catch (error) {
      setProblems([apiErrorMessage(error, "Foto utama gagal diganti. Coba lagi.")]);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (photo: ManagedPhoto) => {
    setBusy("delete");
    setProblems([]);
    setFeedback("");
    try {
      await deleteDestinationPhoto(destinationId, photo.id);
      const next = photos.filter((item) => item.id !== photo.id);
      setPhotos(next);
      setSelectedId(next[0]?.id ?? null);
      setFeedback("Foto dihapus.");
      router.refresh();
    } catch (error) {
      setProblems([apiErrorMessage(error, "Foto gagal dihapus. Coba lagi.")]);
    } finally {
      setBusy(null);
      deleteDialog.hide();
    }
  };

  const [main, ...gallery] = photos;

  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Foto destinasi</h2>
      <p className="mt-1 text-sm text-muted">Perubahan foto langsung tersimpan, terpisah dari tombol Simpan perubahan.</p>

      <div className="mt-4 space-y-3">
        {main ? (
          <PhotoChoice
            photo={{ ...main, caption: describe(main) }}
            selected={selectedId === main.id}
            onSelect={() => setSelectedId(main.id)}
            className="block aspect-[16/8] w-full sm:aspect-[16/5]"
            sizes="(max-width: 1024px) 100vw, 900px"
            priority
          />
        ) : (
          <EmptySlot label="Belum ada foto utama" className="aspect-[16/8] w-full sm:aspect-[16/5]" />
        )}

        {gallery.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
            {gallery.map((photo) => (
              <PhotoChoice
                key={photo.id}
                photo={{ ...photo, caption: describe(photo) }}
                selected={selectedId === photo.id}
                onSelect={() => setSelectedId(photo.id)}
                className="aspect-[4/3]"
                sizes="(max-width: 640px) 33vw, 220px"
              />
            ))}
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={acceptedTypes.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={onFiles}
      />

      <p className="mt-4 text-xs text-muted">
        {photos.length} dari {maxFiles} foto · Maksimal {formatFileSize(maxBytes)} per foto · JPG/PNG/WebP
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={busy !== null || photos.length >= maxFiles}>
          <AdminIcon name={busy === "upload" ? "refresh" : "plus"} className={cn("h-4 w-4", busy === "upload" && "animate-spin")} />
          {busy === "upload" ? "Mengunggah…" : "Tambah foto"}
        </Button>
        <Button type="button" variant="outline" onClick={makeMain} disabled={busy !== null || !selected || selected.id === main?.id}>
          {busy === "main" ? "Menyimpan…" : "Jadikan foto utama"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => selected && deleteDialog.show(selected)}
          disabled={busy !== null || !selected}
          className="hover:border-danger hover:text-danger"
        >
          Hapus foto terpilih
        </Button>
      </div>

      {problems.length > 0 && (
        <div role="alert" className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          <ul className="space-y-0.5">
            {problems.map((problem) => (
              <li key={problem} className="break-words">
                {problem}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p role="status" className="mt-3 text-sm font-medium text-success empty:hidden">
        {feedback}
      </p>

      {deleteDialog.target && (
        <FormDialog
          key={deleteDialog.key}
          open={deleteDialog.open}
          onClose={deleteDialog.hide}
          title="Hapus foto ini?"
          description={`${describe(deleteDialog.target)} akan dihapus dari halaman destinasi. Tindakan ini tidak dapat dibatalkan.`}
          pending={busy === "delete"}
          pendingLabel="Menghapus…"
          submitLabel="Hapus foto"
          submitTone="danger"
          onSubmit={() => remove(deleteDialog.target!)}
        />
      )}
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
  photo: ManagedPhoto;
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
