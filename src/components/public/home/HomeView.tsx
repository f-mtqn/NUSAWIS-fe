import Container from "@/components/layouts/Container";
import type { HomeData } from "@/types/public";
import CategoryStrip from "./CategoryStrip";
import CrowdStatusList from "./CrowdStatusList";
import HeroBanner from "./HeroBanner";
import HomeTopBand from "./HomeTopBand";
import SearchBar from "@/components/public/SearchBar";
import PopularSection from "./PopularSection";

/** Beranda publik. Murni presentasional: seluruh data datang dari props. */
export default function HomeView({ data }: { data: HomeData }) {
  return (
    <div className="overflow-x-hidden">
      <HomeTopBand>
        <SearchBar />
        <HeroBanner hero={data.hero} promo={data.promo} />
        <CategoryStrip categories={data.categories} />
      </HomeTopBand>

      <Container className="flex flex-col gap-16 py-12 sm:py-14 lg:gap-20 lg:py-16">
        <PopularSection destinations={data.popular} />
        <CrowdStatusList items={data.crowd} generatedAt={data.generatedAt} />
      </Container>
    </div>
  );
}
