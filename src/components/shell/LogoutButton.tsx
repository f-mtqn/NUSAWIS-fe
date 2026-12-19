"use client";

import { useTransition, type ReactNode } from "react";

/**
 * Tombol "Keluar" yang memanggil Server Action logout per peran (menghapus cookie
 * sesi lalu mengalihkan ke halaman masuk area). Dipanggil lewat transition, bukan
 * <form>, agar tetap jalan walau menu dropdown langsung tertutup saat diklik.
 */
export default function LogoutButton({
  action,
  className,
  role,
  children,
}: {
  action: () => Promise<void>;
  className?: string;
  /** "menuitem" saat berada di dalam Dropdown. */
  role?: "menuitem";
  children: ReactNode;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      role={role}
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={() => startTransition(() => action())}
      className={className}
    >
      {children}
    </button>
  );
}
