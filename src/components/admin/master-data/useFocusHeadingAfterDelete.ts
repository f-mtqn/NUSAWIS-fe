"use client";

import { useEffect, useRef } from "react";

/**
 * Setelah baris dihapus, tombol pemicunya hilang bersama barisnya. Panggil fungsi yang
 * dikembalikan saat hapus berhasil: fokus pindah ke judul daftar begitu `items` diperbarui.
 */
export function useFocusHeadingAfterDelete(headingId: string, items: unknown[]) {
  const requested = useRef(false);
  useEffect(() => {
    if (!requested.current) return;
    requested.current = false;
    document.getElementById(headingId)?.focus();
  }, [headingId, items]);
  return () => {
    requested.current = true;
  };
}
