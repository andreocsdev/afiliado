import { NextResponse } from "next/server";
import { SearchAffiliateOffersUseCase } from "@/application/search-affiliate-offers-use-case";
import type { OfferSearchFilters, OfferSortMode } from "@/domain/offer-search-filters";
import { getShopeeEnv } from "@/lib/env";
import { ShopeeClient } from "@/infrastructure/shopee/shopee-client";
import { ShopeeApiError } from "@/infrastructure/shopee/shopee-errors";
import { ShopeeStoreGateway } from "@/infrastructure/shopee/shopee-store-gateway";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const sortModes: OfferSortMode[] = [
  "recommended",
  "discount",
  "commission",
  "estimatedEarning",
  "rating",
  "priceAsc",
  "priceDesc",
];

export async function POST(request: Request) {
  const env = getShopeeEnv();
  if (!env.appId || !env.secret) {
    return NextResponse.json(
      {
        ok: false,
        error: "SHOPEE_CREDENTIALS_MISSING",
        detail: "Configure SHOPEE_APP_ID e SHOPEE_SECRET no servidor antes de buscar ofertas.",
      },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "INVALID_JSON", detail: "Body JSON invalido." }, { status: 400 });
  }

  const parsed = parseFilters(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: "INVALID_FILTERS", detail: parsed.error }, { status: 400 });
  }

  try {
    const client = new ShopeeClient(env);
    const gateway = new ShopeeStoreGateway(client);
    const useCase = new SearchAffiliateOffersUseCase(gateway);
    const result = await useCase.execute(parsed.filters);

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    if (error instanceof ShopeeApiError) {
      return NextResponse.json(
        {
          ok: false,
          error: error.code,
          detail: error.message,
          shopee: error.details,
        },
        { status: error.status },
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: "UNEXPECTED_ERROR",
        detail: error instanceof Error ? error.message : "Erro inesperado.",
      },
      { status: 500 },
    );
  }
}

function parseFilters(input: unknown):
  | { ok: true; filters: OfferSearchFilters }
  | { ok: false; error: string } {
  const body = isRecord(input) ? input : {};
  const sortMode = String(body.sortMode ?? "recommended") as OfferSortMode;
  if (!sortModes.includes(sortMode)) {
    return { ok: false, error: "Ordenacao invalida." };
  }

  const limit = clampInteger(body.limit, 20, 1, 100);
  const page = clampInteger(body.page, 1, 1, Number.MAX_SAFE_INTEGER);
  const planIndex = clampInteger(body.planIndex, 0, 0, Number.MAX_SAFE_INTEGER);
  const categoryId = optionalPositiveInteger(body.categoryId);
  const minPrice = optionalMoney(body.minPrice);
  const maxPrice = optionalMoney(body.maxPrice);
  const minDiscount = optionalPercent(body.minDiscount);
  const minRating = optionalRating(body.minRating);

  if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
    return { ok: false, error: "Preco minimo nao pode ser maior que o preco maximo." };
  }

  return {
    ok: true,
    filters: {
      keyword: String(body.keyword ?? "").trim() || undefined,
      categoryId,
      minPrice,
      maxPrice,
      minDiscount,
      minRating,
      onlyDiscounted: Boolean(body.onlyDiscounted),
      sortMode,
      page,
      limit,
      planIndex,
      loadedIds: Array.isArray(body.loadedIds) ? body.loadedIds.map(String) : [],
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function clampInteger(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

function optionalPositiveInteger(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function optionalMoney(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function optionalPercent(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 100 ? parsed : undefined;
}

function optionalRating(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 5 ? parsed : undefined;
}
