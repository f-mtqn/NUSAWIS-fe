import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import FavoritesView from "@/components/public/favorites/FavoritesView";
import { RecommendationError } from "@/components/public/recommendations/RecommendationStates";
import { Skeleton } from "@/components/ui/States";
import { PUBLIC_ROUTES, authHref } from "@/lib/public-routes";
import { getMyFavorites } from "@/services/public";

export const metadata: Metadata = {
  title: "Favorit saya | Nusawis",
  description: "Destinasi yang Anda simpan sebagai favorit.",
};

/** Favorit Wisatawan yang login; selain itu diarahkan ke halaman masuk. */
export default function FavoritesPage() {
  return (
    <div className="overflow-x-clip">
      <Container className="pb-16 pt-6 sm:pt-8 lg:pb-20">
        <Suspense fallback={<FavoritesSkeleton />}>
          <FavoritesContent />
        </Suspense>
      </Container>
    </div>
  );
}

async function FavoritesContent() {
  await connection();

  let data;
  try {
    data = await getMyFavorites();
  } catch (error) {
    const message =
      process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <RecommendationError title="Favorit gagal dimuat" message={message} />;
  }
  if (!data) redirect(authHref(PUBLIC_ROUTES.login, PUBLIC_ROUTES.favorites));

  // key: status di layar dimulai ulang bila favorit berubah dari halaman lain
  return <FavoritesView key={data.items.map((item) => item.slug).join()} data={data} />;
}

function FavoritesSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-10 w-56 max-w-full" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-80 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
