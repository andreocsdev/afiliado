import type { AffiliateStoreGateway } from "@/domain/affiliate-store-gateway";
import type { AffiliateOffer } from "@/domain/affiliate-offer";
import type { OfferSearchFilters, OfferSearchResult } from "@/domain/offer-search-filters";
import { normalizeShopeeProduct } from "./shopee-normalizer";
import { buildDiscoveryPlans } from "./shopee-query-builder";
import type { ShopeeClient } from "./shopee-client";

export class ShopeeStoreGateway implements AffiliateStoreGateway {
  constructor(private readonly client: ShopeeClient) {}

  async searchOffers(filters: OfferSearchFilters): Promise<OfferSearchResult> {
    const plans = buildDiscoveryPlans({
      categoryId: filters.categoryId,
      keyword: filters.keyword,
      sortMode: filters.sortMode,
    });
    const loadedIds = new Set(filters.loadedIds.map(String));
    const seenIds = new Set(loadedIds);
    const offers: AffiliateOffer[] = [];
    const maxAttempts = loadedIds.size ? 6 : 1;
    let page = filters.page;
    let planIndex = filters.planIndex;
    let pageInfo: OfferSearchResult["pageInfo"] = null;
    let exhausted = false;

    for (let attempt = 0; attempt < maxAttempts && offers.length < filters.limit; attempt += 1) {
      const plan = plans[planIndex % plans.length] || { listType: 0 };
      const result = await this.client.fetchProductOffers({
        ...plan,
        keyword: filters.keyword || undefined,
        page,
        limit: filters.limit,
      });
      const connection = result.data?.productOfferV2;
      const rawNodes = Array.isArray(connection?.nodes) ? connection.nodes : [];
      pageInfo = connection?.pageInfo
        ? {
            page: Number(connection.pageInfo.page ?? page),
            limit: Number(connection.pageInfo.limit ?? filters.limit),
            hasNextPage: Boolean(connection.pageInfo.hasNextPage),
            scrollId: connection.pageInfo.scrollId ?? null,
          }
        : null;

      for (const node of rawNodes) {
        const offer = normalizeShopeeProduct(node);
        if (!offer || seenIds.has(offer.id) || !matchesLocalFilters(offer, filters)) continue;
        seenIds.add(offer.id);
        offers.push(offer);
        if (offers.length >= filters.limit) break;
      }

      if (pageInfo?.hasNextPage) {
        page += 1;
      } else {
        planIndex += 1;
        page = 1;
      }

      if (!pageInfo?.hasNextPage && planIndex >= plans.length) {
        exhausted = true;
        break;
      }
    }

    return {
      offers: sortOffers(offers, filters.sortMode),
      pageInfo,
      nextPage: page,
      nextPlanIndex: planIndex,
      hasMore: !exhausted && plans.length > 0,
    };
  }
}

function matchesLocalFilters(offer: AffiliateOffer, filters: OfferSearchFilters): boolean {
  if (filters.onlyDiscounted && !offer.discountRate) return false;
  if (filters.minDiscount != null && offer.discountRate != null && offer.discountRate < filters.minDiscount) return false;
  if (filters.minRating != null && offer.rating != null && offer.rating < filters.minRating) return false;
  if (filters.minPrice != null && offer.price != null && offer.price < filters.minPrice) return false;
  if (filters.maxPrice != null && offer.price != null && offer.price > filters.maxPrice) return false;
  return true;
}

function sortOffers(offers: AffiliateOffer[], sortMode: OfferSearchFilters["sortMode"]): AffiliateOffer[] {
  const sorted = [...offers];
  if (sortMode === "discount") sorted.sort((a, b) => (b.discountRate ?? -1) - (a.discountRate ?? -1));
  if (sortMode === "commission") sorted.sort((a, b) => (b.commissionRate ?? -1) - (a.commissionRate ?? -1));
  if (sortMode === "estimatedEarning") sorted.sort((a, b) => getEstimatedEarning(b) - getEstimatedEarning(a));
  if (sortMode === "rating") sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  if (sortMode === "priceAsc") sorted.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
  if (sortMode === "priceDesc") sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  return sorted;
}

function getEstimatedEarning(offer: AffiliateOffer): number {
  if (offer.price == null || offer.commissionRate == null) return -1;
  return offer.price * (offer.commissionRate / 100);
}
