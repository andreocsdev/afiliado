import type { AffiliateOffer } from "@/domain/affiliate-offer";
import type { OfferPageInfo, OfferSortMode } from "@/domain/offer-search-filters";

export type SearchFiltersState = {
  keyword: string;
  categoryId: string;
  customCategoryId: string;
  minPrice: string;
  maxPrice: string;
  minDiscount: string;
  minRating: string;
  onlyDiscounted: boolean;
  sortMode: OfferSortMode;
  limit: string;
};

export type OffersApiResponse =
  | {
      ok: true;
      offers: AffiliateOffer[];
      pageInfo: OfferPageInfo | null;
      nextPage: number;
      nextPlanIndex: number;
      hasMore: boolean;
    }
  | {
      ok: false;
      error: string;
      detail?: string;
      shopee?: unknown;
    };
