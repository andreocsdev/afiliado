export type ShopeeEnv = {
  appId: string;
  secret: string;
  apiUrl: string;
  timeoutMs: number;
};

export function getShopeeEnv(): ShopeeEnv {
  return {
    appId: process.env.SHOPEE_APP_ID?.trim() ?? "",
    secret: process.env.SHOPEE_SECRET ?? "",
    apiUrl: process.env.SHOPEE_API_URL ?? "https://open-api.affiliate.shopee.com.br/graphql",
    timeoutMs: Number(process.env.SHOPEE_TIMEOUT_MS ?? 15000),
  };
}
