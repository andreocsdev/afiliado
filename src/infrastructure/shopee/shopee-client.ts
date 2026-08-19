import { createShopeeAuthorization } from "./shopee-auth";
import { ShopeeApiError, statusFromGraphQlErrors } from "./shopee-errors";
import type { ShopeeGraphQlResponse, ShopeeProductOfferArgs } from "./shopee-types";
import { buildProductOfferQuery } from "./shopee-query-builder";

export type ShopeeClientOptions = {
  appId: string;
  secret: string;
  apiUrl: string;
  timeoutMs: number;
};

export class ShopeeClient {
  constructor(private readonly options: ShopeeClientOptions) {}

  async fetchProductOffers(args: ShopeeProductOfferArgs): Promise<ShopeeGraphQlResponse> {
    const query = buildProductOfferQuery(args);
    const payload = JSON.stringify({ query });
    const authorization = createShopeeAuthorization(this.options.appId, this.options.secret, payload);

    let response: Response;
    try {
      response = await fetch(this.options.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorization,
        },
        body: payload,
        signal: AbortSignal.timeout(this.options.timeoutMs),
      });
    } catch (error) {
      if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
        throw new ShopeeApiError(`Timeout apos ${this.options.timeoutMs}ms`, 504, "TIMEOUT");
      }
      throw new ShopeeApiError(error instanceof Error ? error.message : "Falha ao chamar a Shopee", 502, "NETWORK_ERROR");
    }

    const text = await response.text();
    const json = parseJson(text);

    if (!response.ok) {
      throw new ShopeeApiError(`HTTP ${response.status} ao chamar a Shopee`, response.status, `HTTP_${response.status}`, json);
    }

    if (Array.isArray(json.errors) && json.errors.length > 0) {
      throw new ShopeeApiError(
        json.errors.map((item) => item.message).filter(Boolean).join(" | ") || "GraphQL error",
        statusFromGraphQlErrors(json.errors),
        "GRAPHQL_ERROR",
        json,
      );
    }

    return json;
  }
}

function parseJson(text: string): ShopeeGraphQlResponse {
  try {
    return text ? (JSON.parse(text) as ShopeeGraphQlResponse) : {};
  } catch {
    return {};
  }
}
