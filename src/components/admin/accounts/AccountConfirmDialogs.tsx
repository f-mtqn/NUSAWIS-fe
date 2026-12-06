"use client";

import FormDialog from "@/components/ui/FormDialog";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROLE_META } from "@/lib/admin-accounts";
import type { AccountListItem } from "@/types/admin";
import type { UserRole } from "@/types/auth";
import type { AccountActions } from "./types";
import { useAccountMutation } from "./useAccountMutation";

/** Konfirmasi ubah peran. Keluar dari PENGELOLA → daftar destinasi yang akan dilepas. */
export function RoleChangeDialog({
  account,
  role,
  open,
  onClose,
  onDone,
  changeRole,
}: {
  account: AccountListItem;
  role: UserRole;
  open: boolean;
  onClose: () => void;
  onDone: (message: string) => void;
  changeRole: AccountActions["changeRole"];
}) {
  const mutation = useAccountMutation();
  const releasing = account.role === "PENGELOLA" && role !== "PENGELOLA" ? account.assignments : [];

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={`Ubah peran ${account.name}?`}
      description={account.email}
      pending={mutation.pending}
      failure={mutation.failure}
      submitLabel={`Ubah menjadi ${ROLE_META[role].label}`}
      submitTone={role === "ADMIN" || releasing.length > 0 ? "danger" : "primary"}
      onSubmit={() =>
        mutation.run(() => changeRole({ id: account.id, role }), {
          onSuccess: (message) => {
            onClose();
            onDone(message);
          },
        })
      }
    >
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-surface p-4">
        <StatusBadge label={ROLE_META[account.role].label} tone={ROLE_META[account.role].tone} />
        <span aria-hidden="true" className="text-muted">
          →
        </span>
        <span className="sr-only">menjadi</span>
        <StatusBadge label={ROLE_META[role].label} tone={ROLE_META[role].tone} />
        <p className="w-full text-sm text-muted">{ROLE_META[role].description}</p>
      </div>

      {role === "ADMIN" && (
        <p className="rounded-lg bg-warning-soft px-3 py-2.5 text-sm font-medium text-warning">
          ADMIN memiliki akses penuh ke seluruh data dan akun di Kabupaten ABC.
        </p>
      )}

      {releasing.length > 0 && (
        <section aria-labelledby="peran-lepas-judul" className="rounded-lg border border-danger/20 bg-danger-soft p-4">
          <h3 id="peran-lepas-judul" className="text-sm font-semibold text-danger">
            {releasing.length} penugasan destinasi akan dilepas
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
            {releasing.map((d) => (
              <li key={d.id}>{d.name}</li>
            ))}
          </ul>
        </section>
      )}

      {role === "PENGELOLA" && (
        <p className="text-sm text-muted">Setelah disimpan, tugaskan destinasi agar pengelola dapat mulai bekerja.</p>
      )}
    </FormDialog>
  );
}

/** Konfirmasi menonaktifkan akun (mengaktifkan kembali tidak perlu konfirmasi). */
export function DeactivateDialog({
  account,
  open,
  onClose,
  onDone,
  changeStatus,
}: {
  account: AccountListItem;
  open: boolean;
  onClose: () => void;
  onDone: (message: string) => void;
  changeStatus: AccountActions["changeStatus"];
}) {
  const mutation = useAccountMutation();

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={`Nonaktifkan akun ${account.name}?`}
      description={account.email}
      pending={mutation.pending}
      pendingLabel="Menonaktifkan…"
      failure={mutation.failure}
      submitLabel="Nonaktifkan akun"
      submitTone="danger"
      onSubmit={() =>
        mutation.run(() => changeStatus({ id: account.id, isActive: false }), {
          onSuccess: (message) => {
            onClose();
            onDone(message);
          },
        })
      }
    >
      <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink">
        <li>Akun tidak dapat masuk ke NUSAWIS sampai diaktifkan kembali.</li>
        {account.role === "PENGELOLA" && account.assignments.length > 0 && (
          <li>
            {account.assignments.length} penugasan destinasi tetap tersimpan, tetapi pengelola tidak dapat mengubah data.
          </li>
        )}
        {account.businesses.approved > 0 && <li>Data usaha tetap tersimpan dan tidak ikut dihapus.</li>}
      </ul>
    </FormDialog>
  );
}
