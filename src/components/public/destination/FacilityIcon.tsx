/** Ikon garis fasilitas (24×24, stroke = currentColor). */
const PATHS: Record<string, string> = {
  parkir: "M7 20V4h6a4 4 0 0 1 0 8H7M7 12h6",
  toilet: "M6 3h12v18H6zM6 12h12M15 8h.01",
  musala: "M4 20h16M6 20v-6a6 6 0 0 1 12 0v6M12 4v2M9.5 20v-4a2.5 2.5 0 0 1 5 0v4",
  "area-piknik": "M3 10h18M6 10l-2 10M18 10l2 10M8 10l-1 6h10l-1-6M6 16h12",
  "jalur-pejalan-kaki": "M6 20c2.5-4 1-7 3.5-9.5S14 7 14 4M6 20h4M14 4h4M9 15h5",
  "akses-kursi-roda": "M9 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4M9 7v6h6l3 7M9 13a5 5 0 1 0 4 8",
  "tempat-sampah": "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
  wifi: "M4 9a12 12 0 0 1 16 0M7 12a8 8 0 0 1 10 0M10 15a4 4 0 0 1 4 0M12 19h.01",
  "area-makan": "M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17.5 21V3c-2.2 0-3.5 2.6-3.5 6.5V13h3.5",
  resepsionis: "M4 18h16M6 18a6 6 0 0 1 12 0M12 6V4M9 18v-4h6v4",
  "titik-jemput": "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  "perlengkapan-tur": "M6 8h12a2 2 0 0 1 2 2v10H4V10a2 2 0 0 1 2-2zM9 8V6a3 3 0 0 1 6 0v2M4 13h16M9 13v2M15 13v2",
  "peralatan-kegiatan": "M14.5 4.5a4 4 0 0 0-5.4 5.4L4 15v5h5l5.1-5.1a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-2.4z",
  fallback: "M5 12l4 4L19 6",
};

export default function FacilityIcon({
  id,
  className = "h-4 w-4",
  strokeWidth = 1.7,
}: {
  id: string;
  className?: string;
  strokeWidth?: number;
}) {
  const path = PATHS[id] ?? PATHS.fallback;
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
      <path d={path} />
    </svg>
  );
}
