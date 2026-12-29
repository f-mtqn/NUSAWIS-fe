"use client";

import { useEffect, useRef } from "react";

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
