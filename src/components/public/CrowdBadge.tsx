import { StatusBadge } from "@/components/ui/StatusBadge";
import { CROWD_LEVEL_META, type CrowdSymbol } from "@/lib/public-routes";
import type { CrowdLevel } from "@/types/public";

/** Simbol keramaian: ○ sepi, ◐ sedang, ● ramai. Warna mengikuti currentColor. */
export function CrowdSymbolIcon({ symbol, className = "h-3 w-3" }: { symbol: CrowdSymbol; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false" className={className}>
      {symbol === "empty" && <circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" strokeWidth="1.5" />}
      {symbol === "half" && (
        <>
          <circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 1.75a4.25 4.25 0 0 0 0 8.5z" fill="currentColor" />
        </>
      )}
      {symbol === "full" && <circle cx="6" cy="6" r="5" fill="currentColor" />}
    </svg>
  );
}

/** Badge tingkat keramaian: simbol + warna + teks, jadi tidak bergantung warna saja. */
export default function CrowdBadge({ level, className }: { level: CrowdLevel | null; className?: string }) {
  if (!level) {
    // Backend: crowd.level null = belum ada data / data lebih tua dari 6 jam.
    return (
      <span title="Data keramaian belum diperbarui" className="inline-flex">
        <StatusBadge label="Belum diperbarui" tone="neutral" className={className} />
      </span>
    );
  }
  const meta = CROWD_LEVEL_META[level];
  return (
    <span title={meta.hint} className="inline-flex">
      <StatusBadge
        label={meta.label}
        tone={meta.tone}
        icon={<CrowdSymbolIcon symbol={meta.symbol} />}
        className={className}
      />
      <span className="sr-only">: {meta.hint}</span>
    </span>
  );
}
