import { Checkbox } from "@/components/ui/Checkbox";
import { AffixInput, FormField, FormFieldset, inputClasses } from "@/components/ui/FormField";
import { fieldDomId, formatThousands } from "@/lib/admin-destination-form";
import type { ReferenceOption, Weekday } from "@/types/admin";
import { cn } from "@/utils/cn";
import FormSection from "./FormSection";
import type { FormBindings } from "./types";

const DAY_PRESETS: { label: string; days: Weekday[] }[] = [
  { label: "Setiap hari", days: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] },
  { label: "Hari kerja", days: ["MON", "TUE", "WED", "THU", "FRI"] },
  { label: "Akhir pekan", days: ["SAT", "SUN"] },
];

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export default function PricingHoursSection({
  form,
  weekdays,
  facilities,
  variedHours,
}: {
  form: FormBindings;
  weekdays: { id: Weekday; name: string; short: string }[];
  facilities: ReferenceOption[];
  /** Jam tersimpan berbeda antarhari, mis. "Senin–Jumat 08.00–17.00 · Sabtu–Minggu 07.00–18.00" */
  variedHours?: string;
}) {
  const { values, setValue, errorFor, touch, disabled } = form;

  const toggle = <T extends string>(list: T[], id: T, checked: boolean) =>
    checked ? [...list, id] : list.filter((x) => x !== id);

  return (
    <FormSection id="operasional" step={3} title="Harga & operasional" description="Tiket, jadwal buka, kapasitas, dan fasilitas.">
      <div className="grid gap-5 sm:grid-cols-2">
        <PriceInput form={form} field="priceMin" errorKey="price.min" label="Harga minimum" hint="Kosongkan bila belum diketahui, isi 0 bila gratis." />
        <PriceInput form={form} field="priceMax" errorKey="price.max" label="Harga maksimum" hint="Dalam Rupiah · per orang." />
      </div>

      <FormFieldset
        id={fieldDomId("operatingDays")}
        legend="Hari operasional"
        error={errorFor("operatingDays")}
        legendAside={
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilihan cepat hari operasional">
            {DAY_PRESETS.map((p) => {
              const active = sameSet(values.operatingDays, p.days);
              return (
                <button
                  key={p.label}
                  type="button"
                  aria-pressed={active}
                  disabled={disabled}
                  onClick={() => {
                    setValue("operatingDays", p.days);
                    touch("operatingDays");
                  }}
                  className={cn(
                    "min-h-8 rounded-full border px-3 text-xs font-medium transition-colors disabled:opacity-50",
                    active
                      ? "border-primary bg-primary-soft text-primary-strong"
                      : "border-line bg-white text-muted hover:border-primary hover:text-primary"
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        }
      >
        <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-4 lg:grid-cols-7">
          {weekdays.map((d) => (
            <Checkbox
              key={d.id}
              label={d.name}
              checked={values.operatingDays.includes(d.id)}
              disabled={disabled}
              onChange={(e) => {
                setValue("operatingDays", toggle(values.operatingDays, d.id, e.target.checked));
                touch("operatingDays");
              }}
            />
          ))}
        </div>
      </FormFieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <TimeInput form={form} field="open" errorKey="hours.open" label="Jam buka" />
        <TimeInput form={form} field="close" errorKey="hours.close" label="Jam tutup" />
      </div>
      {variedHours && (
        <p className="rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
          Jam tersimpan berbeda antarhari: {variedHours}. Jadwal itu tetap dipakai selama hari dan jam di atas tidak diubah.
        </p>
      )}

      <FormField id={fieldDomId("capacity")} label="Kapasitas" error={errorFor("capacity")} hint="Tanpa kapasitas, tingkat keramaian tidak dihitung." className="sm:max-w-xs">
        {(a11y) => (
          <AffixInput
            {...a11y}
            inputMode="numeric"
            autoComplete="off"
            placeholder="200"
            suffix="orang"
            invalid={Boolean(errorFor("capacity"))}
            value={formatThousands(values.capacity)}
            disabled={disabled}
            onChange={(e) => setValue("capacity", e.target.value.replace(/\D/g, "").slice(0, 7))}
            onBlur={() => touch("capacity")}
            className="tabular-nums"
          />
        )}
      </FormField>

      <FormFieldset
        id={fieldDomId("facilityIds")}
        legend="Fasilitas"
        error={errorFor("facilityIds")}
        legendAside={
          <span className="text-xs text-muted" aria-live="polite">
            {values.facilityIds.length} dipilih
          </span>
        }
      >
        <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-3 lg:grid-cols-4">
          {facilities.map((f) => (
            <Checkbox
              key={f.id}
              label={f.name}
              checked={values.facilityIds.includes(f.id)}
              disabled={disabled}
              onChange={(e) => setValue("facilityIds", toggle(values.facilityIds, f.id, e.target.checked))}
            />
          ))}
        </div>
      </FormFieldset>
    </FormSection>
  );
}

function PriceInput({
  form,
  field,
  errorKey,
  label,
  hint,
}: {
  form: FormBindings;
  field: "priceMin" | "priceMax";
  errorKey: string;
  label: string;
  hint: string;
}) {
  const { values, setValue, errorFor, touch, disabled } = form;
  const error = errorFor(errorKey);
  return (
    <FormField id={fieldDomId(errorKey)} label={label} error={error} hint={hint}>
      {(a11y) => (
        <AffixInput
          {...a11y}
          inputMode="numeric"
          autoComplete="off"
          placeholder="15.000"
          prefix="Rp"
          invalid={Boolean(error)}
          value={formatThousands(values[field])}
          disabled={disabled}
          // Simpan digit saja; tampilan diberi pemisah ribuan
          onChange={(e) => setValue(field, e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 10))}
          onBlur={() => {
            touch("price.min");
            touch("price.max");
          }}
          className="tabular-nums"
        />
      )}
    </FormField>
  );
}

function TimeInput({
  form,
  field,
  errorKey,
  label,
}: {
  form: FormBindings;
  field: "open" | "close";
  errorKey: string;
  label: string;
}) {
  const { values, setValue, errorFor, touch, disabled } = form;
  const error = errorFor(errorKey);
  return (
    <FormField id={fieldDomId(errorKey)} label={`${label} (WIB)`} error={error}>
      {(a11y) => (
        <input
          {...a11y}
          type="time"
          step={300}
          value={values[field]}
          disabled={disabled || values.operatingDays.length === 0}
          onChange={(e) => setValue(field, e.target.value)}
          onBlur={() => {
            touch("hours.open");
            touch("hours.close");
          }}
          className={inputClasses({ invalid: Boolean(error), className: "h-11 tabular-nums" })}
        />
      )}
    </FormField>
  );
}
