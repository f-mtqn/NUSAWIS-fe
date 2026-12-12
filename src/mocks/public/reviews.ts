/**
 * Data contoh (fiktif) ulasan destinasi publik. Jumlah ulasan selalu sama
 * dengan reviewCount destinasi, dan sebaran bintangnya diatur agar rata-rata
 * mendekati rating destinasi.
 *
 * HANYA diimpor oleh service layer (src/services/public).
 */
import { summarizeReviewList } from "@/lib/public-destination";
import type { PublicDestination, PublicReview, ReviewRating } from "@/types/public";

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* ---------- Nama & komentar ---------- */

const NAMES = [
  "Rani", "Dimas", "Sinta", "Bagas", "Ayu", "Fajar", "Nabila", "Yoga", "Citra", "Hendra",
  "Maya", "Rizky", "Dewi", "Arif", "Putri", "Bima", "Laras", "Galih", "Intan", "Reza",
  "Wulan", "Adi", "Sari", "Teguh", "Nadia", "Bayu", "Kartika", "Ilham", "Ratna", "Doni",
];

const COMMENTS = [
  "Tempatnya bersih dan terawat. Cocok untuk kunjungan singkat bersama keluarga.",
  "Suasana tenang, cocok untuk beristirahat sejenak dari keramaian.",
  "Petugas ramah dan informasi yang diberikan cukup jelas.",
  "Pemandangan bagus, terutama saat pagi hari.",
  "Fasilitas memadai. Toilet dan area parkir dalam kondisi baik.",
  "Harga tiket masuk masih terjangkau untuk wisata keluarga.",
  "Akses jalan menuju lokasi cukup mudah diikuti.",
  "Area pikniknya luas, tetapi tempat sampah perlu ditambah.",
  "Datang saat hari kerja agar lebih leluasa menikmati tempat.",
  "Anak-anak senang, banyak ruang terbuka untuk bermain.",
  "Pemandu lokal membantu kami memahami cerita di sekitar lokasi.",
  "Tempatnya instagramable, banyak spot foto yang menarik.",
  "Cuaca sejuk dan udaranya segar. Bawa jaket bila datang sore.",
  "Pelayanan cepat, tetapi kursi makan perlu ditambah saat ramai.",
  "Menu yang disajikan enak dan porsinya pas.",
  "Kamar bersih dan air panas berfungsi dengan baik.",
  "Lokasinya strategis, dekat dengan destinasi lain.",
  "Informasi jam operasional akurat, tidak perlu menunggu lama.",
  "Pilihan aktivitasnya seru dan cocok untuk kelompok.",
  "Harga sesuai dengan fasilitas yang didapat.",
  "Tempat sampah dan toilet bersih. Semoga terus dirawat.",
  "Pemandangan senja di sini sangat indah.",
  "Butuh tanda penunjuk arah tambahan di beberapa persimpangan.",
  "Reservasi mudah, konfirmasi dari pengelola cepat.",
  "Suasana ramai saat akhir pekan, datang lebih awal lebih nyaman.",
  "Pelayanan ramah dan tempatnya nyaman untuk keluarga.",
];

type CuratedReview = {
  authorName: string;
  rating: ReviewRating;
  comment: string;
  /** Tanggal (09.00 WIB) */
  date: string;
};

const CURATED_REVIEWS: Record<string, CuratedReview[]> = {
  "taman-lembah-aruna": [
    {
      authorName: "Rani",
      rating: 5,
      comment: "Jalur jalan kaki mudah dilalui. Area piknik cukup nyaman untuk beristirahat.",
      date: "2026-10-20",
    },
    {
      authorName: "Dimas",
      rating: 5,
      comment: "Petunjuk menuju taman jelas. Sebaiknya datang lebih pagi agar lebih leluasa.",
      date: "2026-10-18",
    },
    {
      authorName: "Sinta",
      rating: 4,
      comment: "Informasi jam buka membantu kami menyusun rencana kunjungan.",
      date: "2026-10-15",
    },
    {
      authorName: "Bagas",
      rating: 5,
      comment: "Tempatnya bersih dan nyaman untuk piknik keluarga.",
      date: "2026-10-12",
    },
    {
      authorName: "Ayu",
      rating: 4,
      comment: "Pemandangannya bagus, tetapi parkir agak penuh saat akhir pekan.",
      date: "2026-10-09",
    },
  ],
};

const toIso = (date: string) => new Date(`${date}T02:00:00.000Z`).toISOString();

/* ---------- Sebaran bintang ---------- */

/**
 * Bintang untuk `count` ulasan dengan total `targetSum`, dimulai dari 4 bintang
 * agar hasilnya realistis. Indeks yang dinaikkan/diturunkan ditentukan seed.
 */
function distributeRatings(count: number, targetSum: number, seed: number): ReviewRating[] {
  if (count <= 0) return [];
  const total = clamp(targetSum, count, count * 5);
  const ratings = new Array<ReviewRating>(count).fill(4);
  let diff = total - count * 4;
  let index = seed % count;

  while (diff > 0) {
    const i = index % count;
    if (ratings[i] < 5) {
      ratings[i] = (ratings[i] + 1) as ReviewRating;
      diff--;
    }
    index++;
  }

  while (diff < 0) {
    const i = index % count;
    if (ratings[i] > 1) {
      ratings[i] = (ratings[i] - 1) as ReviewRating;
      diff++;
    }
    index++;
  }

  return ratings;
}

/* ---------- Publik ---------- */

/** Rata-rata satu desimal dari daftar ulasan (0 bila kosong). */
export const summarizeReviews = summarizeReviewList;

export function getMockDestinationReviews(destination: PublicDestination): PublicReview[] {
  const seed = hash(destination.id);
  const count = Math.max(0, destination.reviewCount);
  if (count === 0) return [];

  const curated = (CURATED_REVIEWS[destination.slug] ?? []).slice(0, count);
  const curatedNames = new Set(curated.map((review) => review.authorName));
  const availableNames = NAMES.filter((name) => !curatedNames.has(name));

  const remainingCount = count - curated.length;
  const targetSum = clamp(Math.round(destination.rating * count), count, count * 5);
  const curatedSum = curated.reduce((sum, review) => sum + review.rating, 0);
  const remainingTarget = clamp(
    targetSum - curatedSum,
    remainingCount,
    remainingCount * 5
  );
  const generatedRatings = distributeRatings(remainingCount, remainingTarget, seed);

  const reviews: PublicReview[] = curated.map((review, index) => ({
    id: `rev-${destination.id}-${index + 1}`,
    destinationId: destination.id,
    authorName: review.authorName,
    rating: review.rating,
    comment: review.comment,
    createdAt: toIso(review.date),
  }));

  const generatedBase = curated.length > 0 ? Date.parse("2026-10-06T02:00:00.000Z") : Date.parse("2026-10-20T02:00:00.000Z");

  for (let i = 0; i < remainingCount; i++) {
    const daysAgo = (i + 1) * 3 + (seed % 4);
    reviews.push({
      id: `rev-${destination.id}-${curated.length + i + 1}`,
      destinationId: destination.id,
      authorName: availableNames[i % availableNames.length] ?? `Pengunjung ${i + 1}`,
      rating: generatedRatings[i],
      comment: COMMENTS[(seed + i) % COMMENTS.length],
      createdAt: new Date(generatedBase - daysAgo * 86_400_000).toISOString(),
    });
  }

  return reviews.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}
