import type { AffiliateOffer } from "@/domain/affiliate-offer";
import type { ShopeeProductOfferNode } from "./shopee-types";

export function parseMoney(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const normalized = Number(String(value).replace(",", "."));
  return Number.isFinite(normalized) ? normalized : null;
}

export function parseRate(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(String(value).replace(",", "."));
  if (!Number.isFinite(parsed)) return null;
  return parsed <= 1 ? parsed * 100 : parsed;
}

export function normalizeShopeeProduct(product: ShopeeProductOfferNode): AffiliateOffer | null {
  const id = String(product.itemId ?? "");
  if (!id) return null;

  const priceMin = parseMoney(product.priceMin);
  const priceMax = parseMoney(product.priceMax);
  const price = parseMoney(product.price) ?? priceMin ?? priceMax;
  const affiliateLink = product.offerLink || product.productLink || "";

  return {
    id,
    itemId: product.itemId == null ? null : String(product.itemId),
    name: product.productName || "Produto sem nome",
    imageUrl: product.imageUrl || "",
    price,
    priceMin,
    priceMax,
    discountRate: parseMoney(product.priceDiscountRate),
    rating: parseMoney(product.ratingStar),
    commissionRate: parseRate(product.commissionRate),
    affiliateLink,
    productLink: product.productLink || "",
    shopName: product.shopName || "",
    productCategoryIds: Array.isArray(product.productCatIds)
      ? product.productCatIds.map(Number).filter(Number.isFinite)
      : [],
  };
}
