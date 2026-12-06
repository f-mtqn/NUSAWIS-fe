"use client";

import type { AccountListItem } from "@/types/admin";
import { cn } from "@/utils/cn";
import {
  AccountIdentity,
  AccountRowActions,
  ActiveSwitch,
  AssignmentSummary,
  RoleSelect,
  type AccountRowHandlers,
} from "./AccountCells";

/**
 * Daftar akun: tabel pada ≥lg (1024px), grid kartu 2 kolom pada tablet,
 * dan 1 kolom pada mobile. Kontrol yang sama dipakai di kedua tampilan.
 */
export default function AccountList({ items, handlers }: { items: AccountListItem[]; handlers: AccountRowHandlers }) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 lg:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Daftar akun beserta peran, status aktif, dan penugasan</caption>
          <thead className="bg-surface">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold text-ink">Akun</th>
              <th scope="col" className="w-44 px-4 py-3 font-semibold text-ink">Peran</th>
              <th scope="col" className="w-40 px-4 py-3 font-semibold text-ink">Aktif</th>
              <th scope="col" className="px-4 py-3 font-semibold text-ink">Penugasan / usaha</th>
              <th scope="col" className="w-44 px-4 py-3 font-semibold text-ink">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((account) => (
              <tr key={account.id} className={cn("align-top transition-colors hover:bg-slate-50/80", !account.isActive && "bg-slate-50/60")}>
                <th scope="row" className="max-w-64 px-4 py-3 text-left font-normal">
                  <AccountIdentity account={account} layout="table" />
                </th>
                <td className="px-4 py-3">
                  <RoleSelect account={account} handlers={handlers} layout="table" />
                </td>
                <td className="px-4 py-2">
                  <ActiveSwitch account={account} handlers={handlers} layout="table" />
                </td>
                <td className="px-4 py-3 pt-5">
                  <AssignmentSummary account={account} />
                </td>
                <td className="px-4 py-3">
                  <AccountRowActions account={account} handlers={handlers} layout="table" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label="Daftar akun" className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {items.map((account) => (
          <li
            key={account.id}
            className={cn("flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4", !account.isActive && "bg-slate-50")}
          >
            <AccountIdentity account={account} layout="card" />
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <RoleSelect account={account} handlers={handlers} layout="card" />
              <ActiveSwitch account={account} handlers={handlers} layout="card" />
            </div>
            <div className="text-sm">
              <p className="mb-1 text-xs font-medium text-muted">Penugasan / usaha</p>
              <AssignmentSummary account={account} />
            </div>
            <div className="mt-auto flex border-t border-slate-100 pt-3">
              <AccountRowActions account={account} handlers={handlers} layout="card" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
