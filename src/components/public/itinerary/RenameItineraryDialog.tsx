"use client";

import { useState, type FormEvent } from "react";
import { renameItineraryAction } from "@/app/(public)/itinerary/actions";
import { Button } from "@/components/ui/Button";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { ITINERARY_MAX_TITLE_LENGTH, parseItineraryRenameInput } from "@/lib/public-itinerary";
import type { ItineraryListItem } from "@/types/public";
import ItineraryDialogShell from "./ItineraryDialogShell";

export default function RenameItineraryDialog({
  itinerary,
  onClose,
  onSaved,
}: {
  itinerary: ItineraryListItem;
  onClose: () => void;
  onSaved: (itinerary: ItineraryListItem, message: string) => void;
}) {
  const [title, setTitle] = useState(itinerary.title);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const [fieldError, setFieldError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailure("");
    setFieldError("");

    const parsed = parseItineraryRenameInput({ id: itinerary.id, title });
    if (!parsed.ok) {
      setFailure(parsed.message);
      setFieldError(parsed.fieldErrors?.title ?? "");
      return;
    }

    setPending(true);
    const result = await renameItineraryAction(parsed.value).catch(() => null);
    setPending(false);
    if (!result) {
      setFailure("Server tidak merespons. Periksa koneksi lalu coba lagi.");
      return;
    }
    if (result.ok && result.itinerary) {
      onSaved(result.itinerary, result.message);
      return;
    }
    setFailure(result.message);
    if (!result.ok) setFieldError(result.fieldErrors?.title ?? "");
  }

  return (
    <ItineraryDialogShell
      onClose={onClose}
      pending={pending}
      title="Ubah judul"
      description="Perbarui nama tampilan itinerary ini."
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
            Batal
          </Button>
          <Button type="submit" form="rename-itinerary-form" loading={pending}>
            {pending ? "Menyimpan…" : "Simpan judul"}
          </Button>
        </>
      }
    >
      <form id="rename-itinerary-form" noValidate onSubmit={handleSubmit}>
        <FormField
          id="rename-itinerary-title"
          label="Judul"
          required
          error={fieldError}
          labelAside={
            <span className="text-xs text-muted">
              {title.length}/{ITINERARY_MAX_TITLE_LENGTH}
            </span>
          }
        >
          {(field) => (
            <input
              {...field}
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={ITINERARY_MAX_TITLE_LENGTH}
              autoFocus
              className={inputClasses({ invalid: Boolean(fieldError), className: "h-11" })}
            />
          )}
        </FormField>

        {failure && (
          <p role="alert" className="mt-3 rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {failure}
          </p>
        )}
      </form>
    </ItineraryDialogShell>
  );
}
