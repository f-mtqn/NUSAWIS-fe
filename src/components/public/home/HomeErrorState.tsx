"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import Container from "@/components/layouts/Container";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/States";
import SearchBar from "@/components/public/SearchBar";
import HomeTopBand from "./HomeTopBand";

/** Data Beranda gagal dimuat: pencarian tetap bisa dipakai, ada tombol coba lagi. */
export default function HomeErrorState({ message }: { message?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="overflow-x-hidden">
      <h1 className="sr-only">Beranda NUSAWIS</h1>
      <HomeTopBand>
        <SearchBar />
      </HomeTopBand>
      <Container className="py-12 sm:py-16">
        <ErrorState
          className="rounded-2xl"
          icon={<PublicIcon name="alert" className="h-8 w-8" />}
          title="Beranda gagal dimuat"
          description={message ?? "Periksa koneksi Anda lalu coba lagi. Anda tetap dapat mencari destinasi."}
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
      </Container>
    </div>
  );
}
