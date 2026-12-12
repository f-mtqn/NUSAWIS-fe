import PublicIcon from "@/components/public/PublicIcon";

/**
 * Pratinjau peta bergaya (bukan gambar statis) sebagai pengganti kotak "X":
 * jalan, Ruang terbuka, dan penanda lokasi. Detail koordinat tetap di teks.
 */
export default function LocationMapPreview({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={`Pratinjau peta lokasi ${label}`}
      className="relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
    >
      <svg viewBox="0 0 400 250" aria-hidden="true" focusable="false" className="h-full w-full">
        <rect width="400" height="250" className="fill-slate-100" />

        {/* Taman / ruang terbuka */}
        <ellipse cx="100" cy="58" rx="58" ry="34" className="fill-emerald-100" />
        <ellipse cx="318" cy="196" rx="64" ry="40" className="fill-emerald-100" />
        <ellipse cx="248" cy="42" rx="32" ry="22" className="fill-emerald-100/80" />

        {/* Air */}
        <path
          d="M330 0h70v250h-34c-22-36-6-74-24-112s-4-88-12-138z"
          className="fill-sky-200"
        />

        {/* Jalan utama */}
        <path
          d="M-20 196C56 180 86 128 168 116s126 22 252-44"
          fill="none"
          className="stroke-white"
          strokeWidth="20"
          strokeLinecap="round"
        />
        <path
          d="M186 -20c8 54 26 82 22 130s-20 78-28 160"
          fill="none"
          className="stroke-white"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Jalan kecil */}
        <g fill="none" className="stroke-slate-300" strokeWidth="2.5" strokeLinecap="round">
          <path d="M18 96c42 10 68 6 104-8" />
          <path d="M206 64c38-14 66-14 100-6" />
          <path d="M58 224c18-32 44-46 76-52" />
          <path d="M232 156c30-4 48-16 64-34" />
          <path d="M92 18c6 30 4 54-4 78" />
        </g>

        <circle cx="168" cy="116" r="30" className="fill-primary" opacity="0.14" />
        <circle cx="168" cy="116" r="14" className="fill-primary" opacity="0.22" />
      </svg>

      <span className="absolute left-[42%] top-[46%] -translate-x-1/2 -translate-y-full">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white shadow-[0_8px_20px_-4px_rgba(15,23,42,0.45)] ring-4 ring-white">
          <PublicIcon name="mapPin" className="h-5 w-5" strokeWidth={2} />
        </span>
      </span>

      <span className="absolute bottom-2.5 left-3 rounded-md bg-white/85 px-2 py-0.5 text-[10px] font-medium text-slate-500 backdrop-blur-sm">
        Kabupaten ABC
      </span>
    </div>
  );
}
