import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Lebar & padding konten yang sama untuk Navbar, Footer, dan halaman. */
export default function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[90rem] px-4 sm:px-6 lg:px-20", className)}>
      {children}
    </div>
  );
}
