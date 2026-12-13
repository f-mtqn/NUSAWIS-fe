/**
 * Data contoh (fiktif) itinerary publik: tiga itinerary desain + penyimpanan
 * yang bisa diubah (Server Action). Disimpan di globalThis agar perubahan
 * bertahan selama proses server mock berjalan.
 *
 * HANYA diimpor oleh service layer (src/services/public).
 */
import type { Itinerary, ItineraryStop } from "@/types/public";
import { getMockDestinationDetail } from "./destination-detail";
import { getMockPublicDestinations } from "./destinations";

// Waktu seed mengikuti proses server agar teks "10 menit lalu" wajar saat dibuka.
const NOW = Date.now();

/** "08.00" → "08:00" */
const toTimeValue = (value: string) => (value.includes(".") ? value.replace(".", ":") : value);

function buildStop(slug: string, startTime: string, endTime: string, costPerPerson: number, crowdMinutesAgo: number): ItineraryStop {
  const destination = getMockPublicDestinations().find((item) => item.slug === slug);
  if (!destination) throw new Error(`Mock destinasi ${slug} tidak ditemukan.`);
  const detail = getMockDestinationDetail(destination, NOW);

  return {
    id: `stop-${destination.id}-${startTime.replace(":", "")}`,
    destinationId: destination.id,
    destinationSlug: destination.slug,
    destinationName: destination.name,
    category: destination.category,
    district: destination.district,
    openingHours: {
      open: toTimeValue(detail.visit.open),
      close: toTimeValue(detail.visit.close),
    },
    startTime,
    endTime,
    costPerPerson,
    crowdLevel: destination.crowdLevel,
    crowdUpdatedAt: new Date(NOW - crowdMinutesAgo * 60_000).toISOString(),
  };
}

function buildSeed(): Itinerary[] {
  return [
    {
      id: "itn-1",
      slug: "akhir-pekan-aruna-seroja",
      title: "Akhir pekan Aruna–Seroja",
      startDate: "2026-11-07",
      endDate: "2026-11-08",
      participants: 3,
      budget: 450_000,
      updatedAt: "2026-11-01T09:00:00+07:00",
      days: [
        {
          date: "2026-11-07",
          stops: [
            buildStop("taman-lembah-aruna", "09:00", "11:00", 25_000, 18),
            buildStop("warung-rasa-desa", "12:00", "13:00", 35_000, 10),
          ],
        },
        {
          date: "2026-11-08",
          stops: [
            buildStop("lokakarya-anyaman", "09:00", "11:00", 40_000, 24),
            buildStop("danau-seroja", "13:00", "15:00", 20_000, 15),
          ],
        },
      ],
    },
    {
      id: "itn-2",
      slug: "jelajah-lestari-bersama",
      title: "Jelajah Lestari bersama",
      startDate: "2026-11-14",
      endDate: "2026-11-14",
      participants: 2,
      budget: 150_000,
      updatedAt: "2026-11-10T10:00:00+07:00",
      days: [
        {
          date: "2026-11-14",
          stops: [
            buildStop("bukit-cakrawala", "09:00", "11:00", 50_000, 12),
            buildStop("kebun-wana-asri", "13:00", "15:00", 30_000, 20),
          ],
        },
      ],
    },
    {
      id: "itn-3",
      slug: "liburan-keluarga-seroja",
      title: "Liburan keluarga Seroja",
      startDate: "2026-11-21",
      endDate: "2026-11-22",
      participants: 4,
      budget: 600_000,
      updatedAt: "2026-11-18T08:30:00+07:00",
      days: [
        { date: "2026-11-21", stops: [] },
        { date: "2026-11-22", stops: [] },
      ],
    },
  ];
}

const globalStore = globalThis as typeof globalThis & {
  __nusawisMockItineraries?: Itinerary[];
};

export function getMockItineraryStore(): Itinerary[] {
  globalStore.__nusawisMockItineraries ??= buildSeed();
  return globalStore.__nusawisMockItineraries;
}

export function setMockItineraryStore(items: Itinerary[]) {
  globalStore.__nusawisMockItineraries = items;
}

/** Slug awal untuk generateStaticParams; itinerary baru tetap dapat dibuka dinamis. */
export const MOCK_ITINERARY_SLUGS = [
  "akhir-pekan-aruna-seroja",
  "jelajah-lestari-bersama",
  "liburan-keluarga-seroja",
];
