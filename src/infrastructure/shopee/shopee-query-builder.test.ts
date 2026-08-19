import { describe, expect, it } from "vitest";
import { buildDiscoveryPlans, buildProductOfferQuery, getApiSortType } from "./shopee-query-builder";

describe("Shopee query builder", () => {
  it("maps UI sorting to Shopee sort types", () => {
    expect(getApiSortType("commission", true)).toBe(5);
    expect(getApiSortType("estimatedEarning", true)).toBe(5);
    expect(getApiSortType("priceDesc", false)).toBe(3);
    expect(getApiSortType("priceAsc", false)).toBe(4);
    expect(getApiSortType("recommended", true)).toBe(1);
    expect(getApiSortType("recommended", false)).toBeUndefined();
  });

  it("renders productOfferV2 with only provided arguments", () => {
    const query = buildProductOfferQuery({
      keyword: "celular",
      productCatId: 123,
      sortType: 5,
      page: 2,
      limit: 20,
    });

    expect(query).toContain("productOfferV2(");
    expect(query).toContain('keyword: "celular"');
    expect(query).toContain("productCatId: 123");
    expect(query).toContain("sortType: 5");
    expect(query).toContain("page: 2");
    expect(query).toContain("limit: 20");
    expect(query).toContain("offerLink");
  });

  it("builds category fallback plans without duplicates", () => {
    const plans = buildDiscoveryPlans({ categoryId: 123, keyword: "fone", sortMode: "commission" });

    expect(plans.length).toBeGreaterThan(1);
    expect(plans.some((plan) => plan.productCatId === 123)).toBe(true);
    expect(new Set(plans.map((plan) => JSON.stringify(plan))).size).toBe(plans.length);
  });
});
