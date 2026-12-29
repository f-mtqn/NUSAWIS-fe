/**
 * Service area Admin: satu-satunya tempat halaman & Server Action admin mengambil data.
 * Setiap modul mengubah respons backend (src/types/backend.ts) menjadi bentuk yang dipakai
 * komponen (src/types/admin.ts). Peran ADMIN diperiksa lagi oleh backend di setiap endpoint.
 */
export * from "./accounts";
export * from "./audit-log";
export * from "./business-verification";
export {
  deleteDestination,
  getDeletedDestinations,
  getDestinationById,
  getDestinationDetail,
  getDestinationFilterOptions,
  getDestinationFormOptions,
  getDestinationTotal,
  getDestinations,
  restoreDestination,
  saveDestination,
  similarDestinations,
  updateDestinationStatuses,
} from "./destinations";
export * from "./master-data";
export * from "./statistics";
