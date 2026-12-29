"use client";

import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export function NavProgressBar() {
  return (
    <span aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 block h-1 overflow-hidden bg-primary/15">
      <span className="block h-full w-2/5 animate-nav-progress rounded-full bg-primary" />
    </span>
  );
}

export function NavLinkLabel({ children, className }: { children: ReactNode; className?: string }) {
  const { pending } = useLinkStatus();
  return (
    <>
      <span className={cn(className, pending && "text-primary")}>{children}</span>
      {pending && <NavProgressBar />}
    </>
  );
}
