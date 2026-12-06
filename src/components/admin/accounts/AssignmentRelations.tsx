"use client";

import { useState } from "react";
import { SectionCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { joinNames, listNames } from "@/lib/admin-accounts";
import type { AssignmentOverview } from "@/types/admin";
import { formatNumber } from "@/utils/format";

const INITIAL_VISIBLE = 5;

/**
 * Kartu "Relasi penugasan": pengelola → destinasi, plus kalimat destinasi yang
 * dikelola beberapa pengelola. Dihitung ulang dari data setiap kali penugasan berubah.
 */
export default function AssignmentRelations({ overview }: { overview: AssignmentOverview }) {
  const [expanded, setExpanded] = useState(false);
  const { relations, shared } = overview;
  const visible = expanded ? relations : relations.slice(0, INITIAL_VISIBLE);

  return (
    <SectionCard id="relasi-penugasan" title="Relasi penugasan">
      {relations.length === 0 ? (
        <p className="text-sm text-muted">Belum ada pengelola yang ditugaskan ke destinasi.</p>
      ) : (
        <>
          <ul className="space-y-2">
            {visible.map(({ manager, destinations }) => (
              <li key={manager.id} className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
                <span className={manager.isActive ? "font-semibold text-ink" : "font-semibold text-muted line-through"}>
                  {manager.name}
                </span>
                <span aria-hidden="true" className="text-muted">
                  →
                </span>
                <span className="sr-only">mengelola</span>
                <span className={manager.isActive ? "font-semibold text-ink" : "text-muted"}>
                  {joinNames(destinations.map((d) => d.name))}
                </span>
                {!manager.isActive && <StatusBadge label="Akun nonaktif" tone="neutral" />}
              </li>
            ))}
          </ul>
          {relations.length > INITIAL_VISIBLE && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline"
            >
              {expanded ? "Tampilkan lebih sedikit" : `Tampilkan semua (${formatNumber(relations.length)})`}
            </button>
          )}
        </>
      )}

      <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-muted">
        Satu pengelola dapat memiliki beberapa destinasi.{" "}
        {shared.slice(0, 2).map((s) => (
          <span key={s.destination.id}>
            {s.destination.name} dikelola {listNames(s.managers)} sekaligus.{" "}
          </span>
        ))}
        {shared.length > 2 && <span>{formatNumber(shared.length - 2)} destinasi lain juga dikelola bersama. </span>}
        Penugasan bukan kepemilikan eksklusif.
      </p>
    </SectionCard>
  );
}
