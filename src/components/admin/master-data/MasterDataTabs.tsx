"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import type { MasterDataTab } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";

export const tabId = (tab: MasterDataTab) => `data-dasar-tab-${tab}`;
export const panelId = (tab: MasterDataTab) => `data-dasar-panel-${tab}`;

/**
 * Tab data dasar (pola WAI-ARIA tablist, aktivasi otomatis).
 * Panah kiri/kanan, Home, End berpindah tab. Pada layar sempit, strip tab
 * digeser horizontal (tidak membuat halaman melebar) dan tab aktif digulir ke tampilan.
 */
export default function MasterDataTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: MasterDataTab; label: string; count?: number }[];
  active: MasterDataTab;
  onChange: (tab: MasterDataTab) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Geser strip secara horizontal saja (tanpa menggulir halaman ke atas/bawah)
    const strip = listRef.current?.parentElement;
    const el = listRef.current?.querySelector<HTMLElement>(`#${tabId(active)}`);
    if (!strip || !el) return;
    const left = el.offsetLeft; // strip `relative` → offsetParent-nya
    if (left < strip.scrollLeft) strip.scrollLeft = left - 16;
    else if (left + el.offsetWidth > strip.scrollLeft + strip.clientWidth)
      strip.scrollLeft = left + el.offsetWidth - strip.clientWidth + 16;
  }, [active]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.findIndex((t) => t.id === active);
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = targets[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onChange(tabs[next].id);
    document.getElementById(tabId(tabs[next].id))?.focus();
  };

  return (
    <div className="relative -mx-4 overflow-x-auto px-4 shadow-[inset_0_-1px_0_var(--color-line)] sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div
        ref={listRef}
        role="tablist"
        aria-label="Jenis data dasar"
        onKeyDown={onKeyDown}
        className="flex w-max gap-1 sm:gap-2"
      >
        {tabs.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              id={tabId(tab.id)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId(tab.id)}
              tabIndex={selected ? 0 : -1}
              onClick={() => !selected && onChange(tab.id)}
              className={cn(
                "inline-flex min-h-12 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors",
                "focus-visible:rounded-t-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40",
                selected
                  ? "border-primary text-primary"
                  : "border-transparent text-slate-600 hover:border-slate-300 hover:text-ink"
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={cn(
                    "min-w-6 rounded-full px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums",
                    selected ? "bg-primary-soft text-primary-strong" : "bg-slate-100 text-slate-600"
                  )}
                >
                  {formatNumber(tab.count)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
