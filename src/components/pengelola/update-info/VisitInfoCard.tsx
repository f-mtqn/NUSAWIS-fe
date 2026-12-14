import { Checkbox } from "@/components/ui/Checkbox";
import { Card } from "@/components/ui/Card";
import { AffixInput, FormField, FormFieldset, inputClasses } from "@/components/ui/FormField";
import type { DestinationInfo, DestinationInfoErrors } from "@/types/pengelola";
import { cn } from "@/utils/cn";
import { formatThousands } from "@/utils/format";
import type { UpdateInfoValues } from "./types";

/** Form informasi kunjungan: deskripsi, jam buka, kontak, harga, fasilitas. */
export default function VisitInfoCard({
  values,
  errors,
  facilityOptions,
  onChange,
  onToggleFacility,
}: {
  values: UpdateInfoValues;
  errors: DestinationInfoErrors;
  facilityOptions: DestinationInfo["facilityOptions"];
  onChange: (patch: Partial<UpdateInfoValues>) => void;
  onToggleFacility: (id: string) => void;
}) {
  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Informasi kunjungan</h2>

      <div className="mt-5 space-y-5">
        <FormField id="update-description" label="Deskripsi" required error={errors.description}>
          {(a11y) => (
            <textarea
              {...a11y}
              rows={4}
              value={values.description}
              onChange={(e) => onChange({ description: e.target.value })}
              className={cn(
                inputClasses({ invalid: Boolean(errors.description) }),
                "min-h-28 resize-y py-2.5 leading-relaxed"
              )}
            />
          )}
        </FormField>

        <div className="space-y-5 border-t border-slate-100 pt-5">
          <h3 className="text-sm font-semibold text-ink">Jam buka</h3>

          <FormField id="update-operating-days" label="Hari operasional" required error={errors.operatingDays}>
            {(a11y) => (
              <input
                {...a11y}
                value={values.operatingDays}
                onChange={(e) => onChange({ operatingDays: e.target.value })}
                className={inputClasses({ invalid: Boolean(errors.operatingDays) })}
              />
            )}
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="update-open" label="Jam buka" required error={errors.open}>
              {(a11y) => (
                <input
                  {...a11y}
                  type="time"
                  step={60}
                  value={values.open}
                  onChange={(e) => onChange({ open: e.target.value })}
                  className={inputClasses({ invalid: Boolean(errors.open), className: "tabular-nums" })}
                />
              )}
            </FormField>
            <FormField id="update-close" label="Jam tutup" required error={errors.close}>
              {(a11y) => (
                <input
                  {...a11y}
                  type="time"
                  step={60}
                  value={values.close}
                  onChange={(e) => onChange({ close: e.target.value })}
                  className={inputClasses({ invalid: Boolean(errors.close), className: "tabular-nums" })}
                />
              )}
            </FormField>
          </div>
        </div>

        <FormField id="update-contact" label="Kontak" required error={errors.contact}>
          {(a11y) => (
            <input
              {...a11y}
              type="tel"
              autoComplete="off"
              value={values.contact}
              onChange={(e) => onChange({ contact: e.target.value })}
              className={inputClasses({ invalid: Boolean(errors.contact) })}
            />
          )}
        </FormField>

        <div className="space-y-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="update-price-min" label="Harga minimum" required error={errors.priceMin}>
              {(a11y) => (
                <AffixInput
                  {...a11y}
                  inputMode="numeric"
                  autoComplete="off"
                  prefix="Rp"
                  suffix="Anak · Per orang"
                  invalid={Boolean(errors.priceMin)}
                  value={formatThousands(values.priceMin)}
                  onChange={(e) =>
                    onChange({ priceMin: e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 9) })
                  }
                  className="tabular-nums"
                />
              )}
            </FormField>
            <FormField id="update-price-max" label="Harga maksimum" required error={errors.priceMax}>
              {(a11y) => (
                <AffixInput
                  {...a11y}
                  inputMode="numeric"
                  autoComplete="off"
                  prefix="Rp"
                  suffix="Dewasa · Per orang"
                  invalid={Boolean(errors.priceMax)}
                  value={formatThousands(values.priceMax)}
                  onChange={(e) =>
                    onChange({ priceMax: e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 9) })
                  }
                  className="tabular-nums"
                />
              )}
            </FormField>
          </div>
          <p className="text-xs text-muted">
            Harga tidak boleh negatif. Harga minimum tidak boleh melebihi harga maksimum.
          </p>
        </div>

        <FormFieldset id="update-facilities" legend="Fasilitas">
          <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-3">
            {facilityOptions.map((facility) => (
              <Checkbox
                key={facility.id}
                label={facility.name}
                checked={values.facilityIds.includes(facility.id)}
                onChange={() => onToggleFacility(facility.id)}
              />
            ))}
          </div>
        </FormFieldset>
      </div>
    </Card>
  );
}
