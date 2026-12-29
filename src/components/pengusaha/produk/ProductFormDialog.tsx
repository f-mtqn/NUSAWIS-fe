"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import FormDialog from "@/components/ui/FormDialog";
import { AffixInput, FormField, inputClasses } from "@/components/ui/FormField";
import PhotoTile from "@/components/ui/PhotoTile";
import {
  ACCEPTED_PHOTO_ATTR,
  PHOTO_TYPE_LABEL,
  PRODUCT_LIMITS,
  digitsToPrice,
  sanitizePriceDigits,
  validateBusinessProductInput,
  validatePhotoFile,
} from "@/lib/pengusaha";
import type {
  BusinessProduct,
  BusinessProductErrors,
  BusinessProductInput,
  BusinessProductMutationResult,
} from "@/types/pengusaha";
import { apiErrorMessage } from "@/services/backend";
import { uploadProductPhoto } from "@/services/pengusaha/photos";
import { cn } from "@/utils/cn";
import { formatThousands } from "@/utils/format";

/**
 * Modal tambah/ubah produk. Data disimpan lebih dulu lewat Server Action, lalu foto (bila
 * dipilih) diunggah langsung dari browser karena backend butuh id produknya.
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
  /** `photoProblem` terisi bila data tersimpan tetapi fotonya gagal diunggah. */
  onSaved: (product: BusinessProduct, photoProblem?: string) => void;
}) {
  const mode = product ? "edit" : "add";
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [priceDigits, setPriceDigits] = useState(String(product?.price ?? ""));
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState<BusinessProductErrors>({});
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty =
    name !== (product?.name ?? "") ||
    description !== (product?.description ?? "") ||
    priceDigits !== String(product?.price ?? "") ||
    file !== null;

  const onFile = (next: File) => {
    const problem = validatePhotoFile(next);
    setErrors((current) => ({ ...current, photo: problem ?? undefined }));
    if (problem) return;
    discardPreview();
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setFailure("");
  };

  const discardPreview = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview("");
    setFile(null);
  };

  const onFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (chosen) onFile(chosen);
  };

  const handleSubmit = async () => {
    const input: BusinessProductInput = {
      name: name.trim(),
      description: description.trim(),
      price: digitsToPrice(priceDigits),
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
      if (!file) {
        onSaved(result.product);
        return;
      }
      try {
        const { photo_url } = await uploadProductPhoto(result.product.id, file);
        onSaved({ ...result.product, photoUrl: photo_url ?? undefined });
      } catch (error) {
        onSaved(result.product, apiErrorMessage(error, "periksa koneksi lalu coba lagi lewat Edit."));
      }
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
          ? "Produk baru langsung masuk ke daftar usaha Anda."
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
            src={preview || product?.photoUrl}
            alt="Foto produk"
            fallbackLabel="Belum ada foto"
            sizes="96px"
            className="h-20 w-24 shrink-0 rounded-lg border border-slate-200"
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              {product?.photoUrl ? "Ganti foto" : "Pilih foto"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={discardPreview}
              disabled={!file}
            >
              Batalkan pilihan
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
        <p className="mt-2 text-xs text-muted">Maksimal 2 MB · {PHOTO_TYPE_LABEL}</p>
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
            maxLength={PRODUCT_LIMITS.name}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((current) => ({ ...current, name: undefined }));
            }}
            className={inputClasses({ invalid: Boolean(errors.name) })}
          />
        )}
      </FormField>

      <FormField id="produk-deskripsi" label="Deskripsi" error={errors.description}>
        {(a11y) => (
          <textarea
            {...a11y}
            rows={3}
            maxLength={PRODUCT_LIMITS.description}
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

      <FormField id="produk-harga" label="Harga" error={errors.price} hint="Kosongkan bila pengunjung perlu menghubungi Anda untuk harganya.">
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
