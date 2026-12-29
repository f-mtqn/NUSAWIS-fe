import { CrowdSymbolIcon } from "@/components/public/CrowdBadge";
import { CROWD_LEVEL_META } from "@/lib/public-routes";
import { crowdLegend } from "@/lib/pengelola";
import type { CrowdRule } from "@/types/pengelola";
import { cn } from "@/utils/cn";

const SYMBOL_COLOR = {
  SEPI: "text-success",
  SEDANG: "text-warning",
  RAMAI: "text-danger",
} as const;

/**
 * Legenda tingkat keramaian: simbol + label + rentang persen. Tanpa `rule` yang tampil arti
 * tingkatnya saja: ambang diatur Admin dan backend tidak membukanya untuk Pengelola.
 */
export default function CrowdLegend({ rule }: { rule?: CrowdRule }) {
  const levels = rule ? crowdLegend(rule) : (["SEPI", "SEDANG", "RAMAI"] as const).map((level) => ({ level, range: CROWD_LEVEL_META[level].hint }));
  return (
    <ul className="space-y-2.5">
      {levels.map(({ level, range }) => {
        const meta = CROWD_LEVEL_META[level];
        return (
          <li key={level} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm">
            <span className={cn("inline-flex", SYMBOL_COLOR[level])}>
              <CrowdSymbolIcon symbol={meta.symbol} className="h-3.5 w-3.5" />
            </span>
            <span className="font-semibold tracking-wide text-ink">{meta.label}</span>
            <span className="text-muted">{range}</span>
          </li>
        );
      })}
    </ul>
  );
}
