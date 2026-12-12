import type {
  DestinationCardItem,
  DestinationReviewsData,
  PublicDestinationDetail,
  PublicViewer,
} from "@/types/public";
import DestinationGallery from "./DestinationGallery";
import DestinationHeader from "./DestinationHeader";
import DestinationInfoSection from "./DestinationInfoSection";
import DestinationSidebar from "./DestinationSidebar";
import RelatedDestinationsSection from "./RelatedDestinationsSection";
import { DestinationReviewsProvider } from "./ReviewsProvider";
import ReviewsSection from "./ReviewsSection";

/**
 * Komposisi halaman Detail Wisata. Provider ulasan membungkus header & bagian
 * ulasan agar perubahan rating optimistis langsung terlihat di keduanya.
 */
export default function DestinationDetailView({
  destination,
  reviews,
  related,
  similar,
  viewer,
  generatedAt,
}: {
  destination: PublicDestinationDetail;
  reviews: DestinationReviewsData;
  related: DestinationCardItem[];
  similar: DestinationCardItem[];
  viewer: PublicViewer | null;
  generatedAt: string;
}) {
  return (
    <DestinationReviewsProvider
      destinationId={destination.id}
      initialReviews={reviews.items}
      initialSummary={reviews.summary}
      viewer={viewer}
    >
      <article>
        <DestinationHeader destination={destination} />

        <div className="mt-6">
          <DestinationGallery
            photos={destination.photos}
            name={destination.name}
            categoryId={destination.category.id}
          />
        </div>

        <div className="mt-8 grid items-start gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-8">
            <DestinationInfoSection destination={destination} />
          </div>
          <div className="min-w-0 lg:col-span-4">
            <DestinationSidebar destination={destination} generatedAt={generatedAt} />
          </div>
        </div>

        <ReviewsSection destinationName={destination.name} destinationSlug={destination.slug} />

        <RelatedDestinationsSection
          id="usaha-terkait"
          title="Usaha terkait"
          description={`Layanan di sekitar Kecamatan ${destination.district.name}.`}
          items={related}
          emptyTitle="Belum ada usaha terkait"
          emptyDescription="Rekomendasi usaha di sekitar destinasi ini belum tersedia."
        />

        <RelatedDestinationsSection
          id="wisata-serupa"
          title="Wisata serupa"
          description={`Pilihan ${destination.category.name} lainnya di Kabupaten ABC.`}
          items={similar}
          emptyTitle="Belum ada wisata serupa"
          emptyDescription="Rekomendasi destinasi dengan kategori yang sama belum tersedia."
        />
      </article>
    </DestinationReviewsProvider>
  );
}
