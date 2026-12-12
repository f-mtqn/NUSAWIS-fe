"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/States";

/** Detail destinasi gagal dimuat (mode simulasi error). */
export default function DestinationDetailError({ message }: { message?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <ErrorState
      className="rounded-2xl"
      icon={<PublicIcon name="alert" className="h-8 w-8" />}
      title="Detail destinasi gagal dimuat"
      description={message ?? "Periksa koneksi Anda lalu coba lagi."}
      action={
        <Button
          className="rounded-full"
          onClick={() => startTransition(() => router.refresh())}
          disabled={pending}
        >
          <PublicIcon name="refresh" className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          {pending ? "Memuat ulang…" : "Coba lagi"}
        </Button>
      }
    />
  );
}
