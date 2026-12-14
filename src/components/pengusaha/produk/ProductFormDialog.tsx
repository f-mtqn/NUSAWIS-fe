"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import FormDialog from "@/components/ui/FormDialog";
import { AffixInput, FormField, inputClasses } from "@/components/ui/FormField";
import PhotoTile from "@/components/ui/PhotoTile";
import {
  ACCEPTED_PHOTO_ATTR,
  PHOTO_TYPE_LABEL,
  digitsToPrice,
  sanitizePriceDigits,
  validateBusinessProductInput,
  validatePhotoFile,
} from "@/lib/pengusaha";
import type {
  BusinessPhoto,
  BusinessProduct,
  BusinessProductErrors,
  BusinessProductInput,
  BusinessProductMutationResult,
} from "@/types/pengusaha";
import { cn } from "@/utils/cn";
import { formatThousands } from "@/utils/format";

/**
 * Modal tambah/ubah produk. Objek URL foto sengaja tidak direvoke saat dialog
 * ditutup karena URL yang tersimpan dipakai tabel produk pada sesi yang sama.
 */
export default function ProductFormDialog({
  open,
  product,
  onClose,
  submit,
  onSaved,
}: {
  open: boolean;
  /** null = tambah produk baru */
  product: BusinessProduct | null;
  onClose: () => void;
  submit: (input: BusinessProductInput) => Promise<BusinessProductMutationResult>;
  onSaved: (result: { ok: true; items: BusinessProduct[]; updatedAt: string }, mode: "add" | "edit") => void;
}) {
  const mode = product ? "edit" : "add";
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [priceDigits, setPriceDigits] = useState(product ? String(product.price) : "");
  const [photo, setPhoto] = useState<BusinessPhoto | null>(product?.photo ?? null);
  const [errors, setErrors] = useState<BusinessProductErrors>({});
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty =
    name !== (product?.name ?? "") ||
    description !== (product?.description ?? "") ||
    priceDigits !== (product ? String(product.price) : "") ||
    photo?.url !== product?.photo?.url;

  const onFile = (file: File) => {
    const problem = validatePhotoFile(file);
    if (problem) {
      setErrors((current) => ({ ...current, photo: problem }));
      return;
    }
    setPhoto({
      id: `foto-produk-${Date.now().toString(36)}`,
      url: URL.createObjectURL(file),
      alt: name.trim() || "Foto produk",
      fileName: file.name,
      sizeBytes: file.size,
      mimeType: file.type,
    });
    setErrors((current) => ({ ...current, photo: undefined }));
    setFailure("");
  };

  const onFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onFile(file);
  };

  const handleSubmit = async () => {
    const input: BusinessProductInput = {
      name: name.trim(),
      description: description.trim(),
      price: digitsToPrice(priceDigits),
      photo,
    };
    const fieldErrors = validateBusinessProductInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      setFailure("");
      return;
    }

    setPending(true);
    setFailure("");
    setErrors({});
    try {
      const result = await submit(input);
      if (!result.ok) {
        setErrors(result.errors);
        setFailure(result.message ?? "Periksa kembali isian yang ditandai.");
        return;
      }
      onSaved(result, mode);
    } catch {
      setFailure("Produk gagal disimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setPending(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={mode === "add" ? "Tambah produk" : "Edit produk"}
      description={
        mode === "add"
          ? "Produk baru akan tampil di halaman Warung Rasa Desa."
          : "Perbarui nama, deskripsi, harga, atau foto produk."
      }
      dirty={dirty}
      pending={pending}
      failure={failure}
      submitLabel={mode === "add" ? "Tambah produk" : "Simpan perubahan"}
      onSubmit={handleSubmit}
    >
      <div>
        <p className="mb-2 text-sm font-medium text-ink">
          Foto <span className="font-normal text-muted">(opsional)</span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <PhotoTile
            src={photo?.url}
            alt={photo?.alt ?? "Foto produk"}
            fallbackLabel="Belum ada foto"
            sizes="96px"
            className="h-20 w-24 shrink-0 rounded-lg border border-slate-200"
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              Pilih foto
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPhoto(null);
                setErrors((current) => ({ ...current, photo: undefined }));
              }}
              disabled={!photo}
              className="hover:border-danger hover:text-danger"
            >
              Hapus
            </Button>
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPTED_PHOTO_ATTR}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={onFileInput}
        />
        <p className="mt-2 text-xs text-muted">Maksimal 2 MB · {PHOTO_TYPE_LABEL}. Kosongkan untuk foto contoh.</p>
        {errors.photo && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
            {errors.photo}
          </p>
        )}
      </div>

      <FormField id="produk-nama" label="Nama" required error={errors.name}>
        {(a11y) => (
          <input
            {...a11y}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((current) => ({ ...current, name: undefined }));
            }}
            className={inputClasses({ invalid: Boolean(errors.name) })}
          />
        )}
      </FormField>

      <FormField id="produk-deskripsi" label="Deskripsi" required error={errors.description}>
        {(a11y) => (
          <textarea
            {...a11y}
            rows={3}
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setErrors((current) => ({ ...current, description: undefined }));
            }}
            className={cn(
              inputClasses({ invalid: Boolean(errors.description) }),
              "min-h-20 resize-y py-2.5 leading-relaxed"
            )}
          />
        )}
      </FormField>

      <FormField id="produk-harga" label="Harga" required error={errors.price} hint="Harga dalam Rupiah, minimal Rp0.">
        {(a11y) => (
          <AffixInput
            {...a11y}
            inputMode="numeric"
            autoComplete="off"
            prefix="Rp"
            invalid={Boolean(errors.price)}
            value={formatThousands(priceDigits)}
            onChange={(event) => {
              setPriceDigits(sanitizePriceDigits(event.target.value));
              setErrors((current) => ({ ...current, price: undefined }));
            }}
            className="tabular-nums"
          />
        )}
      </FormField>

      <p className="sr-only" aria-live="polite">
        {pending ? "Menyimpan produk" : ""}
      </p>
    </FormDialog>
  );
}
