import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { AffixInput, FormField, inputClasses } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/States";
import { LIMITS, fieldDomId } from "@/lib/admin-destination-form";
import type { CategoryAttributeField } from "@/types/admin";
import FormSection from "./FormSection";
import SelectBox from "./SelectBox";
import type { FormBindings } from "./types";

/** Field atribut dibangkitkan dari skema kategori yang dikirim backend. */
export default function CategoryAttributesSection({
  form,
  categoryName,
  fields,
  changeNotice,
}: {
  form: FormBindings;
  categoryName?: string;
  fields: CategoryAttributeField[];
  /** Muncul setelah kategori diganti dan ada isian atribut yang terhapus */
  changeNotice?: { message: string; onUndo: () => void; onDismiss: () => void };
}) {
  const { values, setValue, errorFor, touch, disabled } = form;

  const setAttribute = (key: string, value: string) => setValue("attributes", { ...values.attributes, [key]: value });

  return (
    <FormSection
      id="atribut"
      step={4}
      title="Atribut kategori"
      description={categoryName ? `Informasi khusus untuk kategori ${categoryName}.` : "Informasi khusus sesuai kategori destinasi."}
    >
      {changeNotice && (
        <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
          <AdminIcon name="info" className="h-4 w-4 shrink-0" />
          <span className="min-w-0 flex-1">{changeNotice.message}</span>
          <span className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={changeNotice.onUndo} className="text-warning hover:bg-warning/10">
              Urungkan
            </Button>
            <Button variant="ghost" size="sm" onClick={changeNotice.onDismiss} aria-label="Tutup pemberitahuan" className="text-warning hover:bg-warning/10">
              <AdminIcon name="close" className="h-4 w-4" />
            </Button>
          </span>
        </div>
      )}

      {!categoryName ? (
        <EmptyState
          icon={<AdminIcon name="table" className="h-7 w-7" />}
          title="Pilih kategori terlebih dahulu"
          description="Atribut yang perlu diisi menyesuaikan kategori destinasi."
          action={
            <Button variant="outline" size="sm" onClick={() => document.getElementById(fieldDomId("categoryId"))?.focus()}>
              Pilih kategori
            </Button>
          }
        />
      ) : fields.length === 0 ? (
        <p className="text-sm text-muted">Kategori ini tidak memiliki atribut tambahan.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((field) => {
            const errorKey = `attributes.${field.key}`;
            const error = errorFor(errorKey);
            const value = values.attributes[field.key] ?? "";
            const common = {
              disabled,
              onBlur: () => touch(errorKey),
            };
            return (
              <FormField
                key={field.key}
                id={fieldDomId(errorKey)}
                label={field.label}
                required={field.required}
                hint={field.hint}
                error={error}
                className={field.type === "textarea" || field.type === "text" ? "sm:col-span-2" : undefined}
              >
                {(a11y) => {
                  switch (field.type) {
                    case "select":
                      return (
                        <SelectBox
                          {...a11y}
                          {...common}
                          value={value}
                          invalid={Boolean(error)}
                          onChange={(v) => setAttribute(field.key, v)}
                          placeholder={`Pilih ${field.label.toLowerCase()}`}
                          options={field.options}
                        />
                      );
                    case "number":
                      return (
                        <AffixInput
                          {...a11y}
                          {...common}
                          inputMode="numeric"
                          autoComplete="off"
                          suffix={field.unit}
                          invalid={Boolean(error)}
                          value={value}
                          onChange={(e) => setAttribute(field.key, e.target.value.replace(/\D/g, "").slice(0, 6))}
                          className="tabular-nums"
                        />
                      );
                    case "textarea":
                      return (
                        <textarea
                          {...a11y}
                          {...common}
                          rows={3}
                          maxLength={field.maxLength ?? LIMITS.attributeText}
                          placeholder={field.placeholder}
                          value={value}
                          onChange={(e) => setAttribute(field.key, e.target.value)}
                          className={inputClasses({ invalid: Boolean(error), className: "resize-y py-2.5" })}
                        />
                      );
                    default:
                      return (
                        <input
                          {...a11y}
                          {...common}
                          type="text"
                          autoComplete="off"
                          maxLength={field.maxLength ?? LIMITS.attributeText}
                          placeholder={field.placeholder}
                          value={value}
                          onChange={(e) => setAttribute(field.key, e.target.value)}
                          className={inputClasses({ invalid: Boolean(error), className: "h-11" })}
                        />
                      );
                  }
                }}
              </FormField>
            );
          })}
        </div>
      )}
    </FormSection>
  );
}
