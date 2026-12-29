"use client";

import { useState, type FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { validateBusinessProfileInput } from "@/lib/pengusaha";
import type { ReferenceOption } from "@/types/admin";
import type {
  BusinessProfile,
  BusinessProfileErrors,
  BusinessProfileInput,
  SaveBusinessProfileResult,
} from "@/types/pengusaha";
import { formatDateTimeWib } from "@/utils/format";
import BusinessFormCard from "./BusinessFormCard";
import { focusFirstProfileError, toProfileFormValues, trimProfileInput } from "./types";

/** Form Profil Usaha: validasi klien + simpan via Server Action. */
export default function ProfilView({
  business,
  categories,
  coverUrl,
  save,
}: {
  business: BusinessProfile;
  categories: ReferenceOption[];
  /** Foto pertama di galeri */
  coverUrl?: string;
  save: (request: BusinessProfileInput) => Promise<SaveBusinessProfileResult>;
}) {
  const [baseline, setBaseline] = useState(() => toProfileFormValues(business));
  const [values, setValues] = useState(baseline);
  const [errors, setErrors] = useState<BusinessProfileErrors>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");

  const change = (patch: Partial<BusinessProfileInput>) => {
    setValues((current) => ({ ...current, ...patch }));
    setFeedback("");
    setErrors((current) => {
      const next = { ...current };
      Object.keys(patch).forEach((key) => {
        delete next[key as keyof BusinessProfileErrors];
      });
      return next;
    });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = trimProfileInput(values);
    const fieldErrors = validateBusinessProfileInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      setFeedback("");
      focusFirstProfileError(fieldErrors);
      return;
    }

    setSaving(true);
    setErrors({});
    setFormError("");
    setFeedback("");
    try {
      const result = await save(input);
      if (!result.ok) {
        setErrors(result.errors);
        setFormError(result.message ?? "Periksa kembali isian yang ditandai.");
        focusFirstProfileError(result.errors);
        return;
      }
      setValues(input);
      setBaseline(input);
      setFeedback(`Perubahan tersimpan ${formatDateTimeWib(result.savedAt)}.`);
    } catch {
      setFormError("Profil usaha gagal disimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setValues(baseline);
    setErrors({});
    setFeedback("");
    setFormError("");
  };

  return (
    <form onSubmit={submit} noValidate>
      <BusinessFormCard
        business={business}
        values={values}
        errors={errors}
        categories={categories}
        coverUrl={coverUrl}
        onFieldChange={change}
        footer={
          <>
            {formError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-sm font-medium text-danger"
              >
                {formError}
              </p>
            )}
            {feedback && (
              <p
                role="status"
                className="mt-4 flex items-start gap-2 rounded-lg border border-success/20 bg-success-soft px-3 py-2 text-sm font-medium text-success"
              >
                <AdminIcon name="tick" className="mt-0.5 h-4 w-4 shrink-0" />
                {feedback}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              <Button type="submit" disabled={saving} className="min-w-36">
                {saving ? (
                  <>
                    <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />
                    Menyimpan…
                  </>
                ) : (
                  "Simpan perubahan"
                )}
              </Button>
              <Button type="button" variant="outline" onClick={reset} disabled={saving}>
                Batal
              </Button>
            </div>
          </>
        }
      />
    </form>
  );
}
