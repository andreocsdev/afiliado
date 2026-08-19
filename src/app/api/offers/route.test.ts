import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const originalEnv = process.env;

describe("POST /api/offers", () => {
  beforeEach(() => {
    process.env = { ...originalEnv };
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.unstubAllGlobals();
  });

  it("rejects requests when Shopee credentials are missing", async () => {
    delete process.env.SHOPEE_APP_ID;
    delete process.env.SHOPEE_SECRET;

    const response = await POST(jsonRequest({ keyword: "fone" }));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.error).toBe("SHOPEE_CREDENTIALS_MISSING");
  });

  it("rejects invalid filter combinations", async () => {
    process.env.SHOPEE_APP_ID = "123";
    process.env.SHOPEE_SECRET = "secret";

    const response = await POST(jsonRequest({ minPrice: 100, maxPrice: 50 }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBe("INVALID_FILTERS");
  });

  it("returns normalized offers from Shopee", async () => {
    process.env.SHOPEE_APP_ID = "123";
    process.env.SHOPEE_SECRET = "secret";
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: {
            productOfferV2: {
              nodes: [
                {
                  itemId: 123,
                  productName: "Produto teste",
                  priceMin: "10",
                  priceMax: "10",
                  priceDiscountRate: 25,
                  offerLink: "https://s.shopee.com.br/abc",
                },
              ],
              pageInfo: { page: 1, limit: 20, hasNextPage: false },
            },
          },
        }),
        { status: 200 },
      ),
    );

    const response = await POST(jsonRequest({ keyword: "produto", limit: 20 }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.offers[0]).toMatchObject({
      id: "123",
      name: "Produto teste",
      affiliateLink: "https://s.shopee.com.br/abc",
    });
  });

  it("normalizes Shopee GraphQL errors", async () => {
    process.env.SHOPEE_APP_ID = "123";
    process.env.SHOPEE_SECRET = "secret";
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify({ errors: [{ message: "error [10020]: Invalid Signature" }] }), { status: 200 }),
    );

    const response = await POST(jsonRequest({ keyword: "produto" }));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBe("GRAPHQL_ERROR");
  });

  it("normalizes network timeouts", async () => {
    process.env.SHOPEE_APP_ID = "123";
    process.env.SHOPEE_SECRET = "secret";
    vi.mocked(fetch).mockRejectedValueOnce(Object.assign(new Error("timeout"), { name: "TimeoutError" }));

    const response = await POST(jsonRequest({ keyword: "produto" }));
    const body = await response.json();

    expect(response.status).toBe(504);
    expect(body.error).toBe("TIMEOUT");
  });
});

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/offers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
