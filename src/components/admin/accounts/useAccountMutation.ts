"use client";

import { useState, useTransition } from "react";
import type { AccountMutationResult } from "@/types/admin";

/**
 * Menjalankan Server Action akun dalam transisi. `failure` menyimpan pesan gagal
 * terakhir (untuk ditampilkan di dialog); callback opsional untuk sukses/gagal.
 */
export function useAccountMutation() {
  const [pending, startTransition] = useTransition();
  const [failure, setFailure] = useState<string>();

  const run = (
    call: () => Promise<AccountMutationResult>,
    handlers: { onSuccess?: (message: string) => void; onFailure?: (message: string) => void } = {}
  ) => {
    setFailure(undefined);
    startTransition(async () => {
      let result: AccountMutationResult;
      try {
        result = await call();
      } catch {
        result = { ok: false, reason: "error", message: "Tidak dapat terhubung ke server. Coba lagi." };
      }
      if (result.ok) handlers.onSuccess?.(result.message);
      else {
        setFailure(result.message);
        handlers.onFailure?.(result.message);
      }
    });
  };

  return { pending, failure, run, clearFailure: () => setFailure(undefined) };
}
