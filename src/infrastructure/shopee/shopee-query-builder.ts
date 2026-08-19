import type { OfferSortMode } from "@/domain/offer-search-filters";
import type { ShopeeProductOfferArgs } from "./shopee-types";

function graphQlValue(value: string | number | boolean): string {
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "true" : "false";
  return JSON.stringify(value);
}

export function buildProductOfferQuery(args: ShopeeProductOfferArgs): string {
  const renderedArgs = Object.entries(args)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `      ${key}: ${graphQlValue(value as string | number | boolean)}`)
    .join("\n");
  const argBlock = renderedArgs ? `\n${renderedArgs}\n    ` : "";

  return `query ProductOffers {
  productOfferV2(${argBlock}) {
    nodes {
      itemId
      productName
      imageUrl
      price
      priceMin
      priceMax
      priceDiscountRate
      ratingStar
      commissionRate
      productLink
      offerLink
      shopName
      productCatIds
    }
    pageInfo {
      page
      limit
      hasNextPage
      scrollId
    }
  }
}`;
}

export function getApiSortType(sortMode: OfferSortMode, hasKeyword: boolean): number | undefined {
  if (sortMode === "commission" || sortMode === "estimatedEarning") return 5;
  if (sortMode === "priceDesc") return 3;
  if (sortMode === "priceAsc") return 4;
  if (sortMode === "recommended" && hasKeyword) return 1;
  return undefined;
}

function uniqueNumbers(values: Array<number | undefined>): number[] {
  const seen = new Set<number>();
  return values.filter((value): value is number => {
    if (value === undefined || seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

export function buildDiscoveryPlans(input: {
  categoryId?: number;
  keyword?: string;
  sortMode: OfferSortMode;
}): Array<Omit<ShopeeProductOfferArgs, "keyword" | "page" | "limit">> {
  const hasKeyword = Boolean(input.keyword);
  const primarySortType = getApiSortType(input.sortMode, hasKeyword);
  const sortTypes = uniqueNumbers([primarySortType, 5, 2, 3, 4, hasKeyword ? 1 : undefined]);
  const listPlans = input.categoryId
    ? [
        { listType: 0, productCatId: input.categoryId },
        { listType: 3, matchId: input.categoryId },
        { listType: 4, matchId: input.categoryId },
        { listType: 1, productCatId: input.categoryId },
        { listType: 2, productCatId: input.categoryId },
      ]
    : [{ listType: 0 }, { listType: 1 }, { listType: 2 }];

  const plans: Array<Omit<ShopeeProductOfferArgs, "keyword" | "page" | "limit">> = [];
  for (const listPlan of listPlans) {
    plans.push({ ...listPlan, sortType: primarySortType });
    for (const sortType of sortTypes) {
      plans.push({ ...listPlan, sortType });
    }
  }

  const keyed = new Map<string, Omit<ShopeeProductOfferArgs, "keyword" | "page" | "limit">>();
  for (const plan of plans) {
    const key = JSON.stringify(plan);
    if (!keyed.has(key)) keyed.set(key, plan);
  }
  return [...keyed.values()];
}
