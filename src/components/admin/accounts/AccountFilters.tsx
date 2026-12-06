"use client";

import { useId, useState, type FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { ACCOUNT_ROLES, ACCOUNT_STATUS_LABEL } from "@/lib/admin-accounts";
import type { AccountStatusFilter } from "@/types/admin";
import type { UserRole } from "@/types/auth";

export interface AccountFilterValues {
  search: string;
  role: UserRole | "";
  status: AccountStatusFilter | "";
}

/**
 * Kartu "Cari akun". Isian disimpan sebagai draf lalu diterapkan lewat
 * "Terapkan filter" (atau Enter). Induk memberi `key` dari filter aktif
 * sehingga draf ter-reset setelah navigasi.
 */
export default function AccountFilters({
  applied,
  pending,
  onApply,
  onReset,
}: {
  applied: AccountFilterValues;
  pending?: boolean;
  onApply: (filters: AccountFilterValues) => void;
  onReset: () => void;
}) {
  const [draft, setDraft] = useState(applied);
  const searchId = useId();
  const dirtyId = useId();

  const dirty = draft.search.trim() !== applied.search || draft.role !== applied.role || draft.status !== applied.status;
  const hasApplied = Boolean(applied.search || applied.role || applied.status);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (dirty) onApply({ ...draft, search: draft.search.trim() });
  };

  const clearSearch = () => {
    setDraft({ ...draft, search: "" });
    if (applied.search) onApply({ ...applied, search: "" });
    document.getElementById(searchId)?.focus();
  };

  return (
    <SectionCard id="cari-akun" title="Cari akun" bodyClassName="pt-2">
      <form role="search" aria-label="Cari dan saring akun" onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor={searchId} className="mb-1.5 block text-sm font-medium text-ink">
            Nama / surel
          </label>
          <div className="relative">
            <AdminIcon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id={searchId}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              maxLength={100}
              value={draft.search}
              onChange={(e) => setDraft({ ...draft, search: e.target.value })}
              placeholder="Cari nama atau surel"
              aria-describedby={dirty ? dirtyId : undefined}
              className="h-11 w-full rounded-lg border border-line bg-white pl-9 pr-11 text-sm text-ink transition-colors placeholder:text-muted/80 hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
            />
            {draft.search && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Hapus pencarian"
                className="absolute right-0.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-slate-100 hover:text-ink"
              >
                <AdminIcon name="close" className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Peran"
            placeholder="Semua peran"
            value={draft.role}
            onChange={(e) => setDraft({ ...draft, role: e.target.value as AccountFilterValues["role"] })}
            options={ACCOUNT_ROLES.map((r) => ({ value: r, label: r }))}
            hint="USER / PENGELOLA / ADMIN"
          />
          <Select
            label="Status akun"
            placeholder="Semua status"
            value={draft.status}
            onChange={(e) => setDraft({ ...draft, status: e.target.value as AccountFilterValues["status"] })}
            options={(Object.keys(ACCOUNT_STATUS_LABEL) as AccountStatusFilter[]).map((s) => ({
              value: s,
              label: ACCOUNT_STATUS_LABEL[s],
            }))}
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button type="submit" disabled={!dirty || pending}>
              Terapkan filter
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={(!hasApplied && !dirty) || pending}
              onClick={() => {
                setDraft({ search: "", role: "", status: "" });
                onReset();
              }}
            >
              Atur ulang
            </Button>
          </div>
          {dirty && (
            <p id={dirtyId} className="flex items-center gap-1.5 text-xs text-warning">
              <AdminIcon name="info" className="h-4 w-4 shrink-0" />
              Perubahan filter belum diterapkan.
            </p>
          )}
        </div>
      </form>
    </SectionCard>
  );
}
