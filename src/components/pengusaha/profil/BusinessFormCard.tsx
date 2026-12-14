"use client";

import { useRef, type ChangeEvent, type ReactNode } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import BusinessStatusBadge from "@/components/shared/BusinessStatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, inputClasses } from "@/components/ui/FormField";
import PhotoTile from "@/components/ui/PhotoTile";
import type { ReferenceOption } from "@/types/admin";
import type { BusinessPhoto, BusinessProfile, BusinessProfileErrors, LinkedDestination } from "@/types/pengusaha";
import { ACCEPTED_PHOTO_ATTR, PHOTO_TYPE_LABEL } from "@/lib/pengusaha";
import { cn } from "@/utils/cn";
import { formatFileSize } from "@/utils/format";
import type { ProfileFormValues } from "./types";

/** Kartu form "Data usaha" + destinasi terkait + foto usaha. */
export default function BusinessFormCard({
  business,
  values,
  errors,
  categories,
  destination,
  photo,
  onFieldChange,
  onOpenDestination,
  onClearDestination,
  onFile,
  onRemovePhoto,
  footer,
}: {
  business: BusinessProfile;
  values: ProfileFormValues;
  errors: BusinessProfileErrors;
  categories: ReferenceOption[];
  destination: LinkedDestination | null;
  photo: BusinessPhoto | null;
  onFieldChange: (patch: Partial<ProfileFormValues>) => void;
  onOpenDestination: () => void;
  onClearDestination: () => void;
  onFile: (file: File) => void;
  onRemovePhoto: () => void;
  footer: ReactNode;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const onFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onFile(file);
  };

  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-lg font-semibold tracking-tight text-ink">Data usaha</h2>
        <BusinessStatusBadge status={business.status} />
      </div>
      <p className="mt-1 text-xs text-muted">* Wajib diisi · Pemilik: {business.owner.name}</p>

      <div className="mt-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="profil-nama" label="Nama usaha" required error={errors.name}>
            {(a11y) => (
              <input
                {...a11y}
                value={values.name}
                onChange={(event) => onFieldChange({ name: event.target.value })}
                className={inputClasses({ invalid: Boolean(errors.name) })}
              />
            )}
          </FormField>
          <FormField
            id="profil-kategori"
            label="Kategori"
            required
            error={errors.categoryId}
            hint="Pilih satu dari enam kategori tetap."
          >
            {(a11y) => (
              <div className="relative">
                <select
                  {...a11y}
                  value={values.categoryId}
                  onChange={(event) => onFieldChange({ categoryId: event.target.value })}
                  className={cn(
                    inputClasses({ invalid: Boolean(errors.categoryId) }),
                    "h-11 appearance-none pr-10"
                  )}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <AdminIcon
                  name="chevronDown"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                />
              </div>
            )}
          </FormField>
        </div>

        <FormField id="profil-alamat" label="Alamat" required error={errors.address}>
          {(a11y) => (
            <input
              {...a11y}
              value={values.address}
              onChange={(event) => onFieldChange({ address: event.target.value })}
              className={inputClasses({ invalid: Boolean(errors.address) })}
            />
          )}
        </FormField>

        <FormField
          id="profil-kontak"
          label="Kontak"
          required
          error={errors.contact}
          hint="Nomor telepon atau WhatsApp usaha."
        >
          {(a11y) => (
            <input
              {...a11y}
              type="tel"
              value={values.contact}
              onChange={(event) => onFieldChange({ contact: event.target.value })}
              className={inputClasses({ invalid: Boolean(errors.contact) })}
            />
          )}
        </FormField>

        <FormField id="profil-deskripsi" label="Deskripsi" required error={errors.description}>
          {(a11y) => (
            <textarea
              {...a11y}
              rows={4}
              value={values.description}
              onChange={(event) => onFieldChange({ description: event.target.value })}
              className={cn(
                inputClasses({ invalid: Boolean(errors.description) }),
                "min-h-24 resize-y py-2.5 leading-relaxed"
              )}
            />
          )}
        </FormField>

        <div className="border-t border-slate-100 pt-5">
          <p className="mb-1.5 text-sm font-medium text-ink">
            Destinasi terkait <span className="font-normal text-muted">(opsional)</span>
          </p>
          <div className="rounded-lg border border-slate-200 bg-surface px-3 py-2.5">
            {destination ? (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                <span className="font-medium text-ink">{destination.name}</span>
                <span aria-hidden="true" className="text-muted">
                  ·
                </span>
                <span className="text-muted">{destination.category}</span>
              </p>
            ) : (
              <p className="text-sm text-muted">Belum ditautkan</p>
            )}
            <p className="mt-1 text-xs text-muted">Tautkan ke destinasi yang terdaftar di NUSAWIS.</p>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="outline" onClick={onOpenDestination}>
              Cari / ganti destinasi
            </Button>
            <Button variant="outline" onClick={onClearDestination} disabled={!destination}>
              Hapus tautan
            </Button>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <p className="mb-2 text-sm font-medium text-ink">Foto usaha</p>
          <PhotoTile
            src={photo?.url}
            alt={photo?.alt ?? `Foto utama ${business.name}`}
            fallbackLabel={`Foto utama ${business.name}`}
            sizes="(max-width: 1024px) 100vw, 900px"
            className="aspect-[16/7] w-full rounded-xl border border-slate-200"
          />

          {photo ? (
            <p className="mt-2 text-xs text-muted">
              {photo.fileName} · {formatFileSize(photo.sizeBytes)}
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted">Belum ada foto.</p>
          )}

          <input
            ref={fileRef}
            type="file"
            accept={ACCEPTED_PHOTO_ATTR}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={onFileInput}
          />

          <div className="mt-2 flex flex-wrap gap-2">
            <Button id="profil-foto" variant="outline" onClick={() => fileRef.current?.click()}>
              Pilih / ganti foto
            </Button>
            <Button
              variant="outline"
              onClick={onRemovePhoto}
              disabled={!photo}
              className="hover:border-danger hover:text-danger"
            >
              Hapus foto
            </Button>
          </div>

          <p className="mt-2 text-xs text-muted">Maksimal 2 MB · {PHOTO_TYPE_LABEL}</p>
          {errors.photo && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.photo}
            </p>
          )}
        </div>
      </div>

      {footer}
    </Card>
  );
}
