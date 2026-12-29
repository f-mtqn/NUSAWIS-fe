"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { DESTINATION_PARAM } from "@/lib/pengelola";
import type { AssignedDestination } from "@/types/pengelola";
import { cn } from "@/utils/cn";

export default function DestinationSelect({
  destinations,
  currentId,
}: {
  destinations: AssignedDestination[];
  currentId: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const current = destinations.find((d) => d.id === currentId) ?? destinations[0];
  if (!current) return null;

  const onChange = (id: string) => {
    const params = new URLSearchParams({ [DESTINATION_PARAM]: id });
    startTransition(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  };

  return (
    <label className="relative block w-full max-w-sm">
      <span className="sr-only">Pilih destinasi yang Anda kelola</span>
      <select
        value={current.id}
        onChange={(e) => onChange(e.target.value)}
        disabled={pending}
        aria-busy={pending || undefined}
        className="disabled:opacity-60 h-11 w-full appearance-none truncate rounded-lg border border-transparent bg-transparent py-2 pl-0 pr-9 text-lg font-semibold tracking-tight text-ink transition-colors hover:bg-primary-soft/60 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-xl"
      >
        {destinations.map((destination) => (
          <option key={destination.id} value={destination.id}>
            {destination.name}
          </option>
        ))}
      </select>
      <AdminIcon
        name={pending ? "refresh" : "chevronDown"}
        className={cn(
          "pointer-events-none absolute right-2 top-1/2 h-5 w-5 -translate-y-1/2 text-primary",
          pending && "animate-spin"
        )}
      />
    </label>
  );
}
