"use client";

import { useTransition, type ReactNode } from "react";
import Spinner from "@/components/ui/Spinner";

export default function LogoutButton({
  action,
  className,
  role,
  children,
}: {
  action: () => Promise<void>;
  className?: string;
  role?: "menuitem";
  children: ReactNode;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      role={role}
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={(event) => {
        event.stopPropagation();
        startTransition(() => action());
      }}
      className={className}
    >
      {children}
      {pending && <Spinner className="ml-auto" />}
    </button>
  );
}
