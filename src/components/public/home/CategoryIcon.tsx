import type { PublicCategoryId } from "@/types/public";

/** Ikon garis per kategori (24×24). Kategori baru tanpa ikon memakai ikon pin peta. */
const PATHS: Record<PublicCategoryId | "fallback", string> = {
  "objek-wisata": "M2.5 20l6.5-10.5 4 6 2.5-3.5L21.5 20zM17 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  kuliner: "M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17.5 21V3c-2.2 0-3.5 2.6-3.5 6.5V13h3.5",
  akomodasi: "M3 19V6M3 15h18v4M21 15v-2.5a3 3 0 0 0-3-3h-7V15M7 12.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5",
  transportasi: "M6 3.5h12a2 2 0 0 1 2 2V17H4V5.5a2 2 0 0 1 2-2zM4 11h16M7.5 17v3M16.5 17v3M7.5 14h.01M16.5 14h.01M9 7h6",
  "jasa-pemandu":
    "M9 7.5a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5M5 21v-5.5L4 14l1.2-4h7.6l1.2 4-1 1.5V21M9 21v-5M16 3v9M16 3.5h4.5l-1.3 2 1.3 2H16",
  "kegiatan-layanan": "M3 7h18v3.2a1.8 1.8 0 0 0 0 3.6V17H3v-3.2a1.8 1.8 0 0 0 0-3.6zM15 7v2M15 11v2M15 15v2",
  fallback: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
};

export default function CategoryIcon({
  id,
  className = "h-7 w-7",
  strokeWidth = 1.6,
}: {
  id: string;
  className?: string;
  strokeWidth?: number;
}) {
  const d = PATHS[id as PublicCategoryId] ?? PATHS.fallback;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}
