export type OfferSortMode =
  | "recommended"
  | "discount"
  | "commission"
  | "estimatedEarning"
  | "rating"
  | "priceAsc"
  | "priceDesc";

export type OfferSearchFilters = {
  keyword?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  minDiscount?: number;
  minRating?: number;
  onlyDiscounted?: boolean;
  sortMode: OfferSortMode;
  page: number;
  limit: number;
  planIndex: number;
  loadedIds: string[];
};

export type OfferPageInfo = {
  page: number;
  limit: number;
  hasNextPage: boolean;
  scrollId?: string | null;
};

export type OfferSearchResult = {
  offers: import("./affiliate-offer").AffiliateOffer[];
  pageInfo: OfferPageInfo | null;
  nextPage: number;
  nextPlanIndex: number;
  hasMore: boolean;
};
