import { describe, expect, it } from "vitest";
import { normalizeShopeeProduct, parseRate } from "./shopee-normalizer";

describe("Shopee normalizer", () => {
  it("normalizes money, rate and affiliate link fallback", () => {
    const offer = normalizeShopeeProduct({
      itemId: 123,
      productName: "Produto teste",
      priceMin: "10,50",
      priceMax: "20",
      priceDiscountRate: 35,
      ratingStar: "4.8",
      commissionRate: "0.0850",
      productLink: "https://shopee.com.br/p",
      offerLink: "",
      productCatIds: ["1", 2],
    });

    expect(offer).toMatchObject({
      id: "123",
      price: 10.5,
      priceMin: 10.5,
      priceMax: 20,
      discountRate: 35,
      rating: 4.8,
      commissionRate: 8.5,
      affiliateLink: "https://shopee.com.br/p",
      productCategoryIds: [1, 2],
    });
  });

  it("returns null when itemId is missing", () => {
    expect(normalizeShopeeProduct({ productName: "Sem ID" })).toBeNull();
  });

  it("keeps percentage rates above one as percentages", () => {
    expect(parseRate("8.5")).toBe(8.5);
  });
});
