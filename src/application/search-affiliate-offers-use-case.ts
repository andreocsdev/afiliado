import type { AffiliateStoreGateway } from "@/domain/affiliate-store-gateway";
import type { OfferSearchFilters, OfferSearchResult } from "@/domain/offer-search-filters";

export class SearchAffiliateOffersUseCase {
  constructor(private readonly gateway: AffiliateStoreGateway) {}

  execute(filters: OfferSearchFilters): Promise<OfferSearchResult> {
    return this.gateway.searchOffers(filters);
  }
}
