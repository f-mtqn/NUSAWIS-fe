/**
 * Data contoh (fiktif) aktivitas wilayah: SATU sumber angka harian untuk
 * Statistik & KPI DAN Ringkasan. HANYA diimpor oleh mock lain dan service layer.
 *
 * - Store harian 1 Jan – 26 Okt 2026: kunjungan, pencarian, kunjungan per kategori,
 *   dan ulasan per bintang. Minggu 13–19 & 20–26 Okt persis seperti desain/Ringkasan;
 *   hari lain dibangkitkan deterministik (akhir pekan lebih ramai, tren naik).
 * - Rincian per destinasi dihitung untuk periode apa pun dengan bobot tetap
 *   (largest remainder), sehingga jumlah destinasi = total kategori = total kunjungan.
 *   Bobot dinyatakan dalam "satuan minggu desain": pada 20–26 Okt hasilnya tepat
 *   2.400 / 1.800 / 1.200 / 900 / 600 untuk lima destinasi teratas.
 */
import type { DestinationListItem, RatingStars, StatisticsPeriod } from "@/types/admin";
import { buildMockDestinations, MOCK_WARUNG_RASA_DESA_NAME } from "./destinations";

export const MOCK_STATISTICS_RANGE: StatisticsPeriod = { from: "2026-01-01", to: "2026-10-26" };
export const MOCK_STATISTICS_UPDATED_AT = "2026-10-26T10:30:00+07:00";

/** Urutan kolom kategori di store (id data dasar) */
export const STAT_CATEGORY_IDS = ["objek-wisata", "kuliner", "akomodasi", "transportasi", "kegiatan-layanan", "jasa-pemandu"] as const;
/** Urutan kolom bintang di store */
export const STAT_STARS: RatingStars[] = [5, 4, 3, 2, 1];

export interface DailyActivity {
  date: string;
  visits: number;
  searches: number;
  /** Kunjungan per kategori (urutan STAT_CATEGORY_IDS) */
  categories: number[];
  /** Ulasan per bintang (urutan STAT_STARS) */
  reviews: number[];
}

/* ---------- Minggu pada desain ---------- */

interface KnownWeek {
  from: string;
  visits: number[];
  searches: number[];
  categories: number[];
  reviews: number[];
}

const KNOWN_WEEKS: KnownWeek[] = [
  {
    // 20–26 Okt 2026 (desain Statistik & KPI / Ringkasan)
    from: "2026-10-20",
    visits: [1200, 1400, 1600, 1300, 2100, 2600, 1800],
    searches: [800, 900, 1100, 1000, 1300, 1800, 1500],
    categories: [5400, 2400, 1800, 900, 900, 600],
    reviews: [600, 400, 130, 42, 28],
  },
  {
    // 13–19 Okt 2026 (periode pembanding Ringkasan)
    from: "2026-10-13",
    visits: [1100, 1250, 1300, 1150, 1700, 2300, 1900],
    searches: [700, 820, 900, 880, 1200, 1500, 1300],
    categories: [4900, 2200, 1500, 800, 700, 600],
    reviews: [490, 370, 130, 40, 20],
  },
];

/** Pengguna aktif = akun UNIK; periode yang tampil di Ringkasan memakai angka pastinya. */
const KNOWN_ACTIVE_USERS: Record<string, number> = {
  "2026-10-20_2026-10-26": 2480,
  "2026-10-13_2026-10-19": 2210,
  "2026-10-01_2026-10-26": 7920,
};
/** Perkiraan untuk periode lain: ±0,207 akun unik per kunjungan (kalibrasi dari minggu desain) */
const ACTIVE_USERS_PER_VISIT = 2480 / 12000;

export function mockActiveUsers(period: StatisticsPeriod, totalVisits: number) {
  return KNOWN_ACTIVE_USERS[`${period.from}_${period.to}`] ?? Math.round(totalVisits * ACTIVE_USERS_PER_VISIT);
}

/* ---------- Pembagian bilangan bulat ---------- */

/** Bagi `total` sesuai bobot; hasil bulat yang jumlahnya tepat `total` (largest remainder). */
export function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (total <= 0 || sum <= 0) return weights.map(() => 0);
  const exact = weights.map((w) => (total * w) / sum);
  const result = exact.map(Math.floor);
  let left = total - result.reduce((a, b) => a + b, 0);
  const order = exact.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) result[order[k].i]++;
  return result;
}

/** Matriks hari × kolom yang jumlah barisnya = total harian dan jumlah kolomnya = total mingguan. */
function allocateMatrix(rowTotals: number[], columnTotals: number[]): number[][] {
  const remaining = [...columnTotals];
  return rowTotals.map((rowTotal, r) => {
    const row = r === rowTotals.length - 1 ? [...remaining] : allocate(rowTotal, remaining);
    row.forEach((v, c) => (remaining[c] -= v));
    return row;
  });
}

/* ---------- Store harian ---------- */

const DAY_MS = 86_400_000;
const toDate = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Profil hari biasa = proporsi minggu desain */
const CATEGORY_PROFILE = KNOWN_WEEKS[0].categories;
const STAR_PROFILE = KNOWN_WEEKS[0].reviews;
const REVIEWS_PER_VISIT = 0.1;

/** Campuran bintang sedikit bergeser per hari (rata-rata ±4,0–4,4) agar tiap periode berbeda */
function starProfile(t: number) {
  const shift = ((t * 29) % 11) - 4; // −4 … +6
  const [five, four, three, two, one] = STAR_PROFILE;
  return [five - shift * 25, four + shift * 15, three + shift * 8, two + shift, one + shift];
}

function generatedDay(date: string, t: number, totalDays: number): DailyActivity {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const weekend = weekday === 0 || weekday === 6;
  const season = 0.8 + 0.2 * (t / totalDays);
  const visits = Math.round((1000 + ((t * 37) % 9) * 140 + (weekend ? 700 : 0)) * season);
  const searches = Math.round((650 + ((t * 53) % 8) * 90 + (weekend ? 450 : 0)) * season);
  return {
    date,
    visits,
    searches,
    categories: allocate(visits, CATEGORY_PROFILE),
    reviews: allocate(Math.round(visits * REVIEWS_PER_VISIT), starProfile(t)),
  };
}

function buildDailyStore(): DailyActivity[] {
  const start = toDate(MOCK_STATISTICS_RANGE.from);
  const totalDays = Math.round((toDate(MOCK_STATISTICS_RANGE.to) - start) / DAY_MS) + 1;
  const days = Array.from({ length: totalDays }, (_, t) => generatedDay(toIso(start + t * DAY_MS), t, totalDays));

  for (const week of KNOWN_WEEKS) {
    const offset = Math.round((toDate(week.from) - start) / DAY_MS);
    const reviewTotal = week.reviews.reduce((a, b) => a + b, 0);
    const categoryRows = allocateMatrix(week.visits, week.categories);
    const reviewRows = allocateMatrix(allocate(reviewTotal, week.visits), week.reviews);
    week.visits.forEach((visits, i) => {
      days[offset + i] = {
        date: days[offset + i].date,
        visits,
        searches: week.searches[i],
        categories: categoryRows[i],
        reviews: reviewRows[i],
      };
    });
  }
  return days;
}

const globalStore = globalThis as typeof globalThis & { __nusawisMockDailyActivity?: DailyActivity[] };

/** Hari dalam periode (dipotong ke rentang data tersedia) */
export function getMockDailyActivity(period: StatisticsPeriod): DailyActivity[] {
  globalStore.__nusawisMockDailyActivity ??= buildDailyStore();
  return globalStore.__nusawisMockDailyActivity.filter((d) => d.date >= period.from && d.date <= period.to);
}

/* ---------- Bobot per destinasi ---------- */

interface FeaturedStats {
  visits: number;
  searches: number;
  reviews: number;
  rating: number;
}

/** Lima destinasi teratas pada desain (nilai = angka minggu 20–26 Okt) */
const WARUNG_ID = buildMockDestinations().find((d) => d.name === MOCK_WARUNG_RASA_DESA_NAME)!.id;
const FEATURED_STATS: Record<string, FeaturedStats> = {
  "dst-001": { visits: 2400, searches: 1600, reviews: 280, rating: 4.6 },
  "dst-018": { visits: 1800, searches: 1200, reviews: 180, rating: 4.4 },
  [WARUNG_ID]: { visits: 1200, searches: 800, reviews: 120, rating: 4.5 },
  "dst-057": { visits: 900, searches: 600, reviews: 90, rating: 4.2 },
  "dst-077": { visits: 600, searches: 500, reviews: 60, rating: 4.4 },
};

const WEEK_VISITS_BY_CATEGORY = Object.fromEntries(STAT_CATEGORY_IDS.map((id, i) => [id, CATEGORY_PROFILE[i]]));
const WEEK_SEARCHES = KNOWN_WEEKS[0].searches.reduce((a, b) => a + b, 0);
const WEEK_REVIEWS = STAR_PROFILE.reduce((a, b) => a + b, 0);

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export interface DestinationWeight {
  id: string;
  /** Bobot kunjungan di dalam kategorinya */
  visits: number;
  searches: number;
  reviews: number;
  /** Rata-rata rating destinasi (tetap) */
  rating: number;
}

/**
 * Bobot untuk destinasi pada store saat ini. Destinasi DRAFT belum tampil di situs
 * publik sehingga berbobot 0. Destinasi lain berbagi sisa angka minggu desain
 * secara deterministik menurut id-nya (stabil walau urutan store berubah).
 */
export function buildDestinationWeights(destinations: DestinationListItem[]): DestinationWeight[] {
  const active = destinations.filter((d) => d.status !== "DRAFT");
  const featured = active.filter((d) => FEATURED_STATS[d.id]);
  const others = active.filter((d) => !FEATURED_STATS[d.id]);
  const weights = new Map<string, DestinationWeight>();

  for (const d of featured) {
    const f = FEATURED_STATS[d.id];
    weights.set(d.id, { id: d.id, visits: f.visits, searches: f.searches, reviews: f.reviews, rating: f.rating });
  }

  // Kunjungan: sisa per kategori dibagi ke destinasi lain dalam kategori itu
  for (const categoryId of STAT_CATEGORY_IDS) {
    const members = others.filter((d) => d.category.id === categoryId);
    const used = featured.filter((d) => d.category.id === categoryId).reduce((sum, d) => sum + FEATURED_STATS[d.id].visits, 0);
    const shares = allocate(Math.max(0, (WEEK_VISITS_BY_CATEGORY[categoryId] ?? 0) - used), members.map((d) => 1 + (hash(d.id) % 9)));
    members.forEach((d, i) => weights.set(d.id, { id: d.id, visits: shares[i], searches: 0, reviews: 0, rating: 0 }));
  }

  // Pencarian & ulasan: sisa global dibagi ke semua destinasi lain
  const usedSearches = featured.reduce((sum, d) => sum + FEATURED_STATS[d.id].searches, 0);
  const usedReviews = featured.reduce((sum, d) => sum + FEATURED_STATS[d.id].reviews, 0);
  const searchShares = allocate(Math.max(0, WEEK_SEARCHES - usedSearches), others.map((d) => 1 + (hash(`${d.id}:s`) % 9)));
  const reviewShares = allocate(Math.max(0, WEEK_REVIEWS - usedReviews), others.map((d) => hash(`${d.id}:r`) % 10));
  others.forEach((d, i) => {
    const w = weights.get(d.id)!;
    w.searches = searchShares[i];
    w.reviews = reviewShares[i];
    w.rating = Math.round((3.8 + (hash(`${d.id}:a`) % 11) / 10) * 10) / 10;
  });

  return destinations.map((d) => weights.get(d.id) ?? { id: d.id, visits: 0, searches: 0, reviews: 0, rating: 0 });
}
