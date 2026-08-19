export type ShopeeProductOfferNode = {
  itemId?: string | number | null;
  productName?: string | null;
  imageUrl?: string | null;
  price?: string | number | null;
  priceMin?: string | number | null;
  priceMax?: string | number | null;
  priceDiscountRate?: string | number | null;
  ratingStar?: string | number | null;
  commissionRate?: string | number | null;
  productLink?: string | null;
  offerLink?: string | null;
  shopName?: string | null;
  productCatIds?: Array<string | number> | null;
};

export type ShopeePageInfo = {
  page?: number | null;
  limit?: number | null;
  hasNextPage?: boolean | null;
  scrollId?: string | null;
};

export type ShopeeGraphQlResponse = {
  data?: {
    productOfferV2?: {
      nodes?: ShopeeProductOfferNode[];
      pageInfo?: ShopeePageInfo | null;
    } | null;
  };
  errors?: Array<{
    message?: string;
    extensions?: {
      code?: number;
      message?: string;
    };
  }>;
};

export type ShopeeProductOfferArgs = {
  keyword?: string;
  productCatId?: number;
  matchId?: number;
  listType?: number;
  sortType?: number;
  page: number;
  limit: number;
};
