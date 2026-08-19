export type AffiliateOffer = {
  id: string;
  itemId: string | null;
  name: string;
  imageUrl: string;
  price: number | null;
  priceMin: number | null;
  priceMax: number | null;
  discountRate: number | null;
  rating: number | null;
  commissionRate: number | null;
  affiliateLink: string;
  productLink: string;
  shopName: string;
  productCategoryIds: number[];
};
