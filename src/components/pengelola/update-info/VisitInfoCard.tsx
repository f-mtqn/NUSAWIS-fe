import { Checkbox } from "@/components/ui/Checkbox";
import { Card } from "@/components/ui/Card";
import { AffixInput, FormField, FormFieldset, inputClasses } from "@/components/ui/FormField";
import { LIMITS, WEEKDAY_OPTIONS } from "@/lib/admin-destination-form";
import { PHONE_MAX_LENGTH } from "@/lib/phone";
import type { DestinationInfo, DestinationInfoErrors } from "@/types/pengelola";
import { cn } from "@/utils/cn";
import { formatThousands } from "@/utils/format";
import type { UpdateInfoValues } from "./types";

/** Form informasi kunjungan: deskripsi, jam buka, kontak, harga, fasilitas. */
export default function VisitInfoCard({
  values,
  errors,
  facilityOptions,
  variedHours,
  onChange,
  onToggleDay,
  onToggleFacility,
}: {
  values: UpdateInfoValues;
  errors: DestinationInfoErrors;
  facilityOptions: DestinationInfo["facilityOptions"];
  variedHours?: string;
  onChange: (patch: Partial<UpdateInfoValues>) => void;
  onToggleDay: (index: number) => void;
  onToggleFacility: (id: string) => void;
}) {
  const closedAllWeek = values.operatingDays.length === 0;
  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Informasi kunjungan</h2>

      <div className="mt-5 space-y-5">
        <FormField id="update-description" label="Deskripsi" error={errors.description}>
          {(a11y) => (
            <textarea
              {...a11y}
              rows={4}
              maxLength={LIMITS.description}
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

          <FormFieldset id="update-operating-days" legend="Hari operasional" error={errors.operatingDays}>
            <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-4 lg:grid-cols-7">
              {WEEKDAY_OPTIONS.map((day, index) => (
                <Checkbox
                  key={day.id}
                  label={day.name}
                  checked={values.operatingDays.includes(index)}
                  onChange={() => onToggleDay(index)}
                />
              ))}
            </div>
          </FormFieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="update-open" label="Jam buka (WIB)" error={errors.open}>
              {(a11y) => (
                <input
                  {...a11y}
                  type="time"
                  step={60}
                  value={values.open}
                  disabled={closedAllWeek}
                  onChange={(e) => onChange({ open: e.target.value })}
                  className={inputClasses({ invalid: Boolean(errors.open), className: "tabular-nums" })}
                />
              )}
            </FormField>
            <FormField id="update-close" label="Jam tutup (WIB)" error={errors.close}>
              {(a11y) => (
                <input
                  {...a11y}
                  type="time"
                  step={60}
                  value={values.close}
                  disabled={closedAllWeek}
                  onChange={(e) => onChange({ close: e.target.value })}
                  className={inputClasses({ invalid: Boolean(errors.close), className: "tabular-nums" })}
                />
              )}
            </FormField>
          </div>
          {closedAllWeek && <p className="text-xs text-muted">Pilih hari operasional untuk mengisi jam buka.</p>}
          {variedHours && (
            <p className="rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
              Jam tersimpan berbeda antarhari: {variedHours}. Jadwal itu tetap dipakai selama hari dan jam di atas tidak diubah.
            </p>
          )}
        </div>

        <FormField id="update-contact" label="Kontak" hint="Nomor telepon yang bisa dihubungi wisatawan." error={errors.contact}>
          {(a11y) => (
            <input
              {...a11y}
              type="tel"
              autoComplete="off"
              maxLength={PHONE_MAX_LENGTH}
              value={values.contact}
              onChange={(e) => onChange({ contact: e.target.value })}
              className={inputClasses({ invalid: Boolean(errors.contact) })}
            />
          )}
        </FormField>

        <div className="space-y-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="update-price-min" label="Harga minimum" error={errors.priceMin}>
              {(a11y) => (
                <AffixInput
                  {...a11y}
                  inputMode="numeric"
                  autoComplete="off"
                  prefix="Rp"
                  suffix="Per orang"
                  invalid={Boolean(errors.priceMin)}
                  value={formatThousands(values.priceMin)}
                  onChange={(e) =>
                    onChange({ priceMin: e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 10) })
                  }
                  className="tabular-nums"
                />
              )}
            </FormField>
            <FormField id="update-price-max" label="Harga maksimum" error={errors.priceMax}>
              {(a11y) => (
                <AffixInput
                  {...a11y}
                  inputMode="numeric"
                  autoComplete="off"
                  prefix="Rp"
                  suffix="Per orang"
                  invalid={Boolean(errors.priceMax)}
                  value={formatThousands(values.priceMax)}
                  onChange={(e) =>
                    onChange({ priceMax: e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 10) })
                  }
                  className="tabular-nums"
                />
              )}
            </FormField>
          </div>
          <p className="text-xs text-muted">
            Kosongkan bila belum diketahui, isi 0 bila gratis. Harga minimum tidak boleh melebihi harga maksimum.
          </p>
        </div>

        <FormFieldset id="update-facilities" legend="Fasilitas" error={errors.facilities}>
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
