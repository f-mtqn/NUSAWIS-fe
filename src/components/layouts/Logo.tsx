import Link from "next/link";
import { cn } from "@/utils/cn";

/** Logo NUSAWIS: tanda persegi + nama. Selalu menautkan ke Beranda. */
export default function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="NUSAWIS, ke Beranda"
      className={cn("inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg md:min-h-9", className)}
    >
      <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 19l6-10 4 6 2.5-3.5L21 19z" />
        </svg>
      </span>
      <span className="text-xl font-bold tracking-tight text-ink">NUSAWIS</span>
    </Link>
  );
}
