"use client";

import { useState, useTransition } from "react";
import type { MasterDataFieldErrors, MasterDataMutationResult } from "@/types/admin";

/**
 * Menjalankan Server Action data dasar dan memetakan hasilnya ke state form:
 * error per field (validasi server), pesan gagal umum, dan callback sukses.
 */
export function useMasterDataMutation(onSuccess: (message: string) => void, onFailure?: (message: string) => void) {
  const [pending, startTransition] = useTransition();
  const [serverErrors, setServerErrors] = useState<MasterDataFieldErrors>({});
  const [failure, setFailure] = useState<string>();

  const run = (call: () => Promise<MasterDataMutationResult>) => {
    setFailure(undefined);
    startTransition(async () => {
      let result: MasterDataMutationResult;
      try {
        result = await call();
      } catch {
        result = { ok: false, reason: "error", message: "Tidak dapat terhubung ke server. Coba lagi." };
      }
      if (result.ok) {
        setServerErrors({});
        onSuccess(result.message);
      } else if (result.reason === "validation") {
        setServerErrors(result.errors);
        onFailure?.(Object.values(result.errors)[0] ?? "Periksa kembali isian Anda.");
      } else {
        setFailure(result.message);
        onFailure?.(result.message);
      }
    });
  };

  const reset = () => {
    setServerErrors({});
    setFailure(undefined);
  };

  return { pending, serverErrors, failure, run, reset, clearServerError: (key: string) =>
    setServerErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    }) };
}
