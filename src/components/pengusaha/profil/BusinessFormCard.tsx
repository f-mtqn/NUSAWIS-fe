"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import BusinessStatusBadge from "@/components/shared/BusinessStatusBadge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, inputClasses } from "@/components/ui/FormField";
import PhotoTile from "@/components/ui/PhotoTile";
import type { ReferenceOption } from "@/types/admin";
import type { BusinessProfile, BusinessProfileErrors, BusinessProfileInput } from "@/types/pengusaha";
import { BUSINESS_LIMITS } from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { cn } from "@/utils/cn";

/** Kartu form "Data usaha" + destinasi terkait + foto utama. */
export default function BusinessFormCard({
  business,
  coverUrl,
  values,
  errors,
  categories,
  onFieldChange,
  footer,
}: {
  business: BusinessProfile;
  coverUrl?: string;
  values: BusinessProfileInput;
  errors: BusinessProfileErrors;
  categories: ReferenceOption[];
  onFieldChange: (patch: Partial<BusinessProfileInput>) => void;
  footer: ReactNode;
}) {
  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-lg font-semibold tracking-tight text-ink">Data usaha</h2>
        <BusinessStatusBadge status={business.status} />
      </div>
      <p className="mt-1 text-xs text-muted">* Wajib diisi · Pemilik: {business.ownerName}</p>

      <div className="mt-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="profil-nama" label="Nama usaha" required error={errors.name}>
            {(a11y) => (
              <input
                {...a11y}
                maxLength={BUSINESS_LIMITS.name}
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

        <FormField id="profil-alamat" label="Alamat" error={errors.address}>
          {(a11y) => (
            <input
              {...a11y}
              maxLength={BUSINESS_LIMITS.address}
              value={values.address}
              onChange={(event) => onFieldChange({ address: event.target.value })}
              className={inputClasses({ invalid: Boolean(errors.address) })}
            />
          )}
        </FormField>

        <FormField
          id="profil-kontak"
          label="Kontak"
          error={errors.contact}
          hint="Nomor telepon atau WhatsApp usaha."
        >
          {(a11y) => (
            <input
              {...a11y}
              type="tel"
              maxLength={BUSINESS_LIMITS.contact}
              value={values.contact}
              onChange={(event) => onFieldChange({ contact: event.target.value })}
              className={inputClasses({ invalid: Boolean(errors.contact) })}
            />
          )}
        </FormField>

        <FormField id="profil-deskripsi" label="Deskripsi" error={errors.description}>
          {(a11y) => (
            <textarea
              {...a11y}
              rows={4}
              maxLength={BUSINESS_LIMITS.description}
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
          <p className="mb-1.5 text-sm font-medium text-ink">Destinasi terkait</p>
          <div className="rounded-lg border border-slate-200 bg-surface px-3 py-2.5">
            <p className={cn("text-sm", business.destination ? "font-medium text-ink" : "text-muted")}>
              {business.destination?.name ?? "Belum ditautkan"}
            </p>
            <p className="mt-1 text-xs text-muted">Ditetapkan peninjau saat usaha disetujui.</p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <p className="mb-2 text-sm font-medium text-ink">Foto utama</p>
          <PhotoTile
            src={coverUrl}
            alt={`Foto utama ${business.name}`}
            fallbackLabel="Belum ada foto"
            sizes="(max-width: 1024px) 100vw, 900px"
            className="aspect-[16/7] w-full rounded-xl border border-slate-200"
          />
          <p className="mt-2 text-xs text-muted">Foto pertama di Galeri Foto dipakai sebagai foto utama.</p>
          <Link href={PENGUSAHA_ROUTES.gallery} className={buttonClasses({ variant: "outline", className: "mt-2" })}>
            Kelola Galeri Foto
          </Link>
        </div>
      </div>

      {footer}
    </Card>
  );
}
