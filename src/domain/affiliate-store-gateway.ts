import type { OfferSearchFilters, OfferSearchResult } from "./offer-search-filters";

export interface AffiliateStoreGateway {
  searchOffers(filters: OfferSearchFilters): Promise<OfferSearchResult>;
}
