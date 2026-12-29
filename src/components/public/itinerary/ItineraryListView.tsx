"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useState } from "react";
import NoticeToast from "@/components/public/NoticeToast";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { leaveItineraryNotes, takeItineraryNotice } from "@/lib/itinerary-notice";
import { itineraryHref, searchItineraries, sortItineraries } from "@/lib/public-itinerary";
import type { ItineraryCategoryOption, ItineraryListItem } from "@/types/public";
import CreateItineraryDialog from "./CreateItineraryDialog";
import DeleteItineraryDialog from "./DeleteItineraryDialog";
import ItineraryCard from "./ItineraryCard";
import ItinerarySearch from "./ItinerarySearch";
import RenameItineraryDialog from "./RenameItineraryDialog";

/** Halaman daftar itinerary: pencarian, kartu, dan dialog tindakan. */
export default function ItineraryListView({
  initialItems,
  categories = [],
}: {
  initialItems: ItineraryListItem[];
  categories?: ItineraryCategoryOption[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const filtered = searchItineraries(items, deferredQuery);

  const [createOpen, setCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<ItineraryListItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ItineraryListItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Pesan dari builder, mis. setelah menyimpan itinerary.
  useEffect(() => {
    const notice = takeItineraryNotice();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sekali saat dibuka, dari sessionStorage
    if (notice) setToast(notice);
  }, []);

  const count = filtered.length;
  const counter =
    count > 0 ? `${count} itinerary · Menampilkan 1–${count} dari ${count}` : "0 itinerary · Tidak ada yang ditampilkan";

  function handleCreated(itinerary: ItineraryListItem, openBuilder: boolean, message: string, notes?: string[]) {
    if (openBuilder) {
      // Catatan itinerary cerdas (mis. budget kurang) ditampilkan di halaman jadwal.
      if (notes && notes.length > 0) leaveItineraryNotes(itinerary.id, notes);
      // Navigasi penuh agar daftar terbaru terbaca saat kembali. Dialog proses tetap tampil sampai pindah.
      // Dibuat otomatis → tampilan baca (termasuk catatannya); dibuat kosong → form edit jadwal.
      window.location.assign(itineraryHref(itinerary.slug, { edit: !itinerary.preferences }));
      return;
    }
    setCreateOpen(false);
    setToast(message);
    setItems((current) => sortItineraries([...current, itinerary]));
    router.refresh();
  }

  function handleRenamed(itinerary: ItineraryListItem, message: string) {
    setItems((current) => sortItineraries(current.map((item) => (item.id === itinerary.id ? itinerary : item))));
    setRenameTarget(null);
    setToast(message);
    router.refresh();
  }

  function handleDeleted(message: string) {
    if (!deleteTarget) return;
    setItems((current) => current.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
    setToast(message);
    router.refresh();
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="rounded transition-colors hover:text-primary">
          Beranda
        </Link>
        <span aria-hidden="true" className="mx-1.5">
          /
        </span>
        <span className="text-ink">Daftar Itinerary</span>
      </nav>

      <div className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Itinerary saya</h1>
        <p className="mt-2 text-[15px] text-muted sm:text-base">
          Kelola jadwal dan perkiraan biaya perjalanan Anda.
        </p>
        <Button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="mt-5 h-11 rounded-xl px-5"
        >
          <PublicIcon name="plus" className="h-4 w-4" strokeWidth={2.2} />
          Buat itinerary
        </Button>
      </div>

      <div className="mt-6">
        <ItinerarySearch query={query} onQueryChange={setQuery} />
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {counter}
      </p>

      {filtered.length > 0 && (
        <div
          aria-hidden="true"
          className="mt-4 hidden rounded-xl border border-slate-200/70 bg-slate-50/80 px-6 py-3 text-[11px] font-semibold uppercase tracking-wide text-muted lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-6"
        >
          <span>Judul dan tanggal</span>
          <span>Peserta dan durasi</span>
          <span>Status budget</span>
        </div>
      )}

      {filtered.length > 0 ? (
        <ul className="mt-4 space-y-3 lg:mt-3">
          {filtered.map((itinerary) => (
            <li key={itinerary.id}>
              <ItineraryCard
                itinerary={itinerary}
                onRename={() => setRenameTarget(itinerary)}
                onDelete={() => setDeleteTarget(itinerary)}
              />
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <EmptyState
          className="mt-4 rounded-2xl py-12"
          icon={<PublicIcon name="calendar" className="h-8 w-8" />}
          title="Belum ada itinerary"
          description="Susun rencana perjalanan pertama Anda dan perkirakan budgetnya."
          action={
            <Button type="button" onClick={() => setCreateOpen(true)} className="rounded-full">
              <PublicIcon name="plus" className="h-4 w-4" />
              Buat itinerary
            </Button>
          }
        />
      ) : (
        <EmptyState
          className="mt-4 rounded-2xl py-12"
          icon={<PublicIcon name="search" className="h-8 w-8" />}
          title="Tidak ada itinerary yang cocok"
          description="Coba kata kunci lain atau bersihkan pencarian."
          action={
            <Button type="button" variant="outline" onClick={() => setQuery("")} className="rounded-full">
              Bersihkan pencarian
            </Button>
          }
        />
      )}

      {items.length > 0 && (
        <div className="mt-8 flex items-center gap-2 text-sm" aria-label="Halaman itinerary">
          <span className="font-semibold text-primary">1</span>
          <span className="text-muted">·</span>
          {query ? (
            <button type="button" onClick={() => setQuery("")} className="rounded text-primary hover:underline">
              Semua itinerary
            </button>
          ) : (
            <span className="text-muted">Semua itinerary</span>
          )}
        </div>
      )}

      {createOpen && (
        <CreateItineraryDialog
          categories={categories}
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}
      {renameTarget && (
        <RenameItineraryDialog
          itinerary={renameTarget}
          onClose={() => setRenameTarget(null)}
          onSaved={handleRenamed}
        />
      )}
      {deleteTarget && (
        <DeleteItineraryDialog
          itinerary={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}

      <NoticeToast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
