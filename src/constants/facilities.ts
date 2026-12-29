/**
 * Nama fasilitas yang dipakai data destinasi. HANYA dipakai sebagai pilihan cadangan selama
 * daftar fasilitas di backend (GET /facilities) masih kosong, supaya filter & form tetap
 * berfungsi. Begitu Admin menambah fasilitas di Data Dasar, daftar backend yang dipakai.
 */
export const DEFAULT_FACILITIES = [
  "AC",
  "Air Panas",
  "Arena Bermain",
  "Dapur",
  "Food Court",
  "Gazebo",
  "Kemasan Hadiah",
  "Mushola",
  "Parkir",
  "Pembayaran QRIS",
  "Pemandu",
  "Sarapan",
  "Spot Foto",
  "Toilet",
  "Toko Suvenir",
  "Warung",
  "Wi-Fi",
];

export const facilityNames = (fromBackend: { name: string }[]) =>
  fromBackend.length > 0 ? fromBackend.map((f) => f.name) : DEFAULT_FACILITIES;
