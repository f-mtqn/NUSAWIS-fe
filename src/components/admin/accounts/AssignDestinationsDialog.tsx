"use client";

import { useId, useState } from "react";
import { DestinationStatusBadge } from "@/components/admin/destinations/shared";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import FormDialog from "@/components/ui/FormDialog";
import { MAX_ASSIGNMENTS, listNames } from "@/lib/admin-accounts";
import { normalizeText } from "@/lib/admin-master-data";
import type { AccountListItem, AssignableDestination } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import type { AccountActions } from "./types";
import { useAccountMutation } from "./useAccountMutation";

/**
 * Panel "Tugaskan Destinasi" untuk PENGELOLA: centang destinasi yang dikelola.
 * Destinasi terpilih tampil paling atas; pengelola lain ditampilkan karena
 * penugasan tidak eksklusif.
 */
export default function AssignDestinationsDialog({
  account,
  destinations,
  open,
  onClose,
  onDone,
  saveAssignments,
}: {
  account: AccountListItem;
  destinations: AssignableDestination[];
  open: boolean;
  onClose: () => void;
  onDone: (message: string) => void;
  saveAssignments: AccountActions["saveAssignments"];
}) {
  const initial = account.assignments.map((d) => d.id);
  const [selected, setSelected] = useState<string[]>(initial);
  const [search, setSearch] = useState("");
  const searchId = useId();
  const statusId = useId();
  const mutation = useAccountMutation();

  const selectedSet = new Set(selected);
  const dirty = selected.length !== initial.length || selected.some((id) => !initial.includes(id));
  const atLimit = selected.length >= MAX_ASSIGNMENTS;

  const term = normalizeText(search);
  const visible = destinations
    .filter((d) => !term || normalizeText(`${d.name} ${d.district}`).includes(term))
    // Terpilih di atas (urutan awal dipertahankan agar daftar tidak melompat saat dicentang)
    .sort((a, b) => Number(initial.includes(b.id)) - Number(initial.includes(a.id)));

  const toggle = (id: string, checked: boolean) => {
    mutation.clearFailure();
    setSelected((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
  };

  const nameOf = (id: string) => destinations.find((d) => d.id === id)?.name ?? id;

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      variant="drawer"
      title={`Tugaskan destinasi · ${account.name}`}
      description="Satu pengelola dapat memiliki beberapa destinasi, dan satu destinasi dapat dikelola beberapa pengelola."
      dirty={dirty}
      pending={mutation.pending}
      failure={mutation.failure}
      submitLabel="Simpan penugasan"
      submitDisabled={!dirty}
      onSubmit={() =>
        mutation.run(() => saveAssignments({ id: account.id, destinationIds: selected }), {
          onSuccess: (message) => {
            onClose();
            onDone(message);
          },
        })
      }
    >
      <section aria-labelledby="terpilih-judul">
        <h3 id="terpilih-judul" className="text-sm font-semibold text-ink">
          Terpilih ({formatNumber(selected.length)}/{MAX_ASSIGNMENTS})
        </h3>
        {selected.length === 0 ? (
          <p className="mt-1.5 text-sm text-warning">Belum ada destinasi. Pengelola tanpa penugasan tidak dapat mengubah data.</p>
        ) : (
          <ul className="mt-2 flex flex-wrap gap-2">
            {selected.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => toggle(id, false)}
                  aria-label={`Lepas ${nameOf(id)}`}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary-muted bg-primary-soft py-1 pl-3 pr-2 text-xs font-medium text-primary-strong hover:border-primary"
                >
                  {nameOf(id)}
                  <AdminIcon name="close" className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div>
        <label htmlFor={searchId} className="mb-1.5 block text-sm font-medium text-ink">
          Cari destinasi
        </label>
        <div className="relative">
          <AdminIcon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id={searchId}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nama destinasi atau kecamatan"
            autoComplete="off"
            aria-describedby={statusId}
            className="h-11 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm text-ink placeholder:text-muted/80 hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <p id={statusId} aria-live="polite" className="mt-1.5 text-xs text-muted">
          {term ? `${formatNumber(visible.length)} destinasi cocok.` : `${formatNumber(destinations.length)} destinasi tersedia.`}
          {atLimit && ` Batas ${MAX_ASSIGNMENTS} destinasi tercapai.`}
        </p>
      </div>

      <fieldset className="min-w-0">
        <legend className="sr-only">Destinasi yang ditugaskan</legend>
        {visible.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-muted">
            Tidak ada destinasi yang cocok dengan “{search.trim()}”.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {visible.map((d) => {
              const checked = selectedSet.has(d.id);
              const others = d.managers.filter((m) => m.id !== account.id).map((m) => m.name);
              const disabled = !checked && atLimit;
              return (
                <li key={d.id}>
                  <label
                    className={cn(
                      "flex min-h-14 cursor-pointer items-start gap-3 px-3 py-2.5 transition-colors hover:bg-slate-50",
                      checked && "bg-primary-soft/50",
                      disabled && "cursor-not-allowed opacity-60"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={(e) => toggle(d.id, e.target.checked)}
                      className="mt-1 size-[18px] shrink-0 cursor-pointer rounded border-line accent-primary disabled:cursor-not-allowed"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-ink">{d.name}</span>
                        <DestinationStatusBadge status={d.status} />
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        Kec. {d.district}
                        {others.length > 0 && ` · Juga dikelola ${listNames(others)}`}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>
    </FormDialog>
  );
}
