"use client";

import { useId, useState, type FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import {
  AUDIT_ACTION_LABELS,
  AUDIT_ACTION_ORDER,
  AUDIT_ACTOR_MAX_LENGTH,
  AUDIT_ENTITY_LABELS,
  AUDIT_ENTITY_ORDER,
  DEFAULT_AUDIT_RANGE,
  isSameRange,
  validateCustomRange,
} from "@/lib/admin-audit-log";
import type {
  AuditActionType,
  AuditActorSuggestion,
  AuditDateRange,
  AuditEntityType,
} from "@/types/admin";
import { cn } from "@/utils/cn";
import DateRangeField, { describeRange } from "./DateRangeField";

export interface AuditFilterValues {
  range: AuditDateRange;
  entity: AuditEntityType | "ALL";
  action: AuditActionType | "ALL";
  actor: string;
}

export type AuditFilterKey = keyof AuditFilterValues | "target";

export const DEFAULT_AUDIT_FILTERS: AuditFilterValues = { range: DEFAULT_AUDIT_RANGE, entity: "ALL", action: "ALL", actor: "" };

const sameFilters = (a: AuditFilterValues, b: AuditFilterValues) =>
  isSameRange(a.range, b.range) && a.entity === b.entity && a.action === b.action && a.actor.trim() === b.actor.trim();

const filtersKey = (v: AuditFilterValues) => JSON.stringify([v.range, v.entity, v.action, v.actor]);

const ENTITY_OPTIONS = AUDIT_ENTITY_ORDER.map((e) => ({ value: e, label: AUDIT_ENTITY_LABELS[e] }));
const ACTION_OPTIONS = AUDIT_ACTION_ORDER.map((a) => ({ value: a, label: AUDIT_ACTION_LABELS[a] }));

/**
 * Kartu "Filter riwayat". Semua kontrol mengubah DRAF; draf baru diterapkan ke URL
 * lewat "Terapkan filter" (atau Enter). "Atur ulang" mengembalikan nilai bawaan.
 * Filter yang sedang berlaku tampil sebagai chip yang bisa dihapus satu per satu.
 */
export default function AuditLogFilters({
  applied,
  targetLabel,
  today,
  actors,
  pending,
  onApply,
  onReset,
  onClear,
}: {
  applied: AuditFilterValues;
  /** Sasaran dari tautan modul lain (?target=), mis. "Destinasi · Danau Seroja" */
  targetLabel?: string;
  today: string;
  actors: AuditActorSuggestion[];
  pending?: boolean;
  onApply: (values: AuditFilterValues) => void;
  onReset: () => void;
  onClear: (key: AuditFilterKey) => void;
}) {
  const actorId = useId();
  const actorListId = useId();
  const dirtyId = useId();
  const [draft, setDraft] = useState(applied);

  // Sinkronkan draf bila filter berubah dari luar (chip, atur ulang, tombol kembali)
  const [syncedKey, setSyncedKey] = useState(filtersKey(applied));
  if (syncedKey !== filtersKey(applied)) {
    setSyncedKey(filtersKey(applied));
    setDraft(applied);
  }

  const rangeError =
    draft.range.preset === "custom" ? validateCustomRange(draft.range.from ?? "", draft.range.to ?? "", today) : undefined;
  const dirty = !sameFilters(draft, applied);
  const canReset = !sameFilters(draft, DEFAULT_AUDIT_FILTERS) || !sameFilters(applied, DEFAULT_AUDIT_FILTERS) || Boolean(targetLabel);

  const update = (patch: Partial<AuditFilterValues>) => setDraft((d) => ({ ...d, ...patch }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!dirty || rangeError || pending) return;
    onApply({ ...draft, actor: draft.actor.trim() });
  };

  const reset = () => {
    setDraft(DEFAULT_AUDIT_FILTERS);
    onReset();
  };

  /* ---------- Chip filter aktif ---------- */
  const chips: { key: AuditFilterKey; label: string }[] = [];
  if (!isSameRange(applied.range, DEFAULT_AUDIT_RANGE)) chips.push({ key: "range", label: `Waktu: ${describeRange(applied.range, today)}` });
  if (applied.entity !== "ALL") chips.push({ key: "entity", label: `Entitas: ${AUDIT_ENTITY_LABELS[applied.entity]}` });
  if (applied.action !== "ALL") chips.push({ key: "action", label: `Aksi: ${AUDIT_ACTION_LABELS[applied.action]}` });
  if (applied.actor) chips.push({ key: "actor", label: `Pelaku: ${applied.actor}` });
  if (targetLabel) chips.push({ key: "target", label: `Sasaran: ${targetLabel}` });

  return (
    <SectionCard id="filter-riwayat" title="Filter riwayat" bodyClassName="pt-2 space-y-4">
      <form
        role="search"
        aria-label="Saring catatan aktivitas"
        onSubmit={submit}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-12"
      >
        <div className="sm:col-span-2 xl:col-span-4">
          <DateRangeField
            value={draft.range}
            today={today}
            error={rangeError}
            disabled={pending}
            onChange={(range) => update({ range })}
          />
        </div>

        <Select
          label="Entitas"
          placeholder="Semua entitas"
          value={draft.entity === "ALL" ? "" : draft.entity}
          disabled={pending}
          onChange={(e) => update({ entity: (e.target.value || "ALL") as AuditFilterValues["entity"] })}
          options={ENTITY_OPTIONS}
          wrapperClassName="xl:col-span-2"
        />

        <Select
          label="Aksi"
          placeholder="Semua aksi"
          value={draft.action === "ALL" ? "" : draft.action}
          disabled={pending}
          onChange={(e) => update({ action: (e.target.value || "ALL") as AuditFilterValues["action"] })}
          options={ACTION_OPTIONS}
          wrapperClassName="xl:col-span-2"
        />

        <div className="min-w-0 sm:col-span-2 xl:col-span-4">
          <label htmlFor={actorId} className="mb-1.5 block text-sm font-medium text-ink">
            Pelaku
          </label>
          <div className="relative">
            <AdminIcon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id={actorId}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              list={actorListId}
              maxLength={AUDIT_ACTOR_MAX_LENGTH}
              value={draft.actor}
              disabled={pending}
              onChange={(e) => update({ actor: e.target.value })}
              placeholder="Semua pelaku · nama atau surel"
              aria-describedby={dirty ? dirtyId : undefined}
              className="h-11 w-full rounded-lg border border-line bg-white pl-9 pr-11 text-sm text-ink transition-colors placeholder:text-muted/80 hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-slate-50 [&::-webkit-search-cancel-button]:hidden"
            />
            {draft.actor && (
              <button
                type="button"
                onClick={() => {
                  update({ actor: "" });
                  document.getElementById(actorId)?.focus();
                }}
                aria-label="Kosongkan pelaku"
                className="absolute right-0.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-slate-100 hover:text-ink"
              >
                <AdminIcon name="close" className="h-4 w-4" />
              </button>
            )}
            <datalist id={actorListId}>
              {actors.map((a) => (
                <option key={a.id} value={a.name} label={`${a.role} · ${a.email}`} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center xl:col-span-12">
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button type="submit" disabled={!dirty || Boolean(rangeError) || pending} className="lg:h-10">
              {pending ? <AdminIcon name="refresh" className="h-4 w-4 animate-spin" /> : <AdminIcon name="search" className="h-4 w-4" />}
              Terapkan filter
            </Button>
            <Button type="button" variant="outline" onClick={reset} disabled={!canReset || pending} className="lg:h-10">
              <AdminIcon name="refresh" className="h-4 w-4" />
              Atur ulang
            </Button>
          </div>
          {dirty && !rangeError && (
            <p id={dirtyId} role="status" className="flex items-center gap-1.5 text-xs text-warning">
              <AdminIcon name="info" className="h-4 w-4 shrink-0" />
              Ada perubahan filter yang belum diterapkan.
            </p>
          )}
        </div>
      </form>

      {chips.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <h3 className="sr-only">Filter yang berlaku</h3>
          <ul className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <li key={chip.key}>
                <span
                  className={cn(
                    "inline-flex min-h-11 max-w-full items-center gap-1 rounded-full bg-primary-soft py-1 pl-3 pr-1 text-sm text-primary-strong ring-1 ring-inset ring-primary-muted lg:min-h-9"
                  )}
                >
                  <span className="truncate">{chip.label}</span>
                  <button
                    type="button"
                    onClick={() => onClear(chip.key)}
                    disabled={pending}
                    aria-label={`Hapus filter ${chip.label}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-primary-muted/60 disabled:opacity-50 lg:h-8 lg:w-8"
                  >
                    <AdminIcon name="close" className="h-3.5 w-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </SectionCard>
  );
}
