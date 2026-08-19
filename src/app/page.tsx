import { OfferSearchApp } from "@/components/offer-search-app";
import { shopeeCategories } from "@/config/categories";

export default function Home() {
  return <OfferSearchApp categories={shopeeCategories} />;
}
