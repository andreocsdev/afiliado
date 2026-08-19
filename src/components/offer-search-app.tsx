"use client";

import { Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { AffiliateCategory } from "@/config/categories";
import type { AffiliateOffer } from "@/domain/affiliate-offer";
import { OfferGrid } from "./offer-grid";
import { SearchFilters } from "./search-filters";
import type { OffersApiResponse, SearchFiltersState } from "./types";

const initialFilters: SearchFiltersState = {
  keyword: "",
  categoryId: "",
  customCategoryId: "",
  minPrice: "",
  maxPrice: "",
  minDiscount: "20",
  minRating: "4.5",
  onlyDiscounted: false,
  sortMode: "recommended",
  limit: "50",
};

type OfferSearchAppProps = {
  categories: AffiliateCategory[];
};

export function OfferSearchApp({ categories }: OfferSearchAppProps) {
  const [filters, setFilters] = useState(initialFilters);
  const [offers, setOffers] = useState<AffiliateOffer[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextPage, setNextPage] = useState(1);
  const [nextPlanIndex, setNextPlanIndex] = useState(0);

  const loadedIds = useMemo(() => offers.map((offer) => offer.id), [offers]);

  async function search(reset: boolean) {
    setBusy(true);
    setError(null);

    if (reset) {
      setOffers([]);
      setNextPage(1);
      setNextPlanIndex(0);
      setHasMore(false);
    }

    const body = buildRequestBody(filters, {
      loadedIds: reset ? [] : loadedIds,
      page: reset ? 1 : nextPage,
      planIndex: reset ? 0 : nextPlanIndex,
    });

    try {
      const response = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as OffersApiResponse;

      if (!response.ok || !data.ok) {
        setError(data.ok ? "Erro inesperado." : data.detail || data.error);
        return;
      }

      setOffers((current) => mergeOffers(reset ? [] : current, data.offers));
      setNextPage(data.nextPage);
      setNextPlanIndex(data.nextPlanIndex);
      setHasMore(data.hasMore);
      if (!data.offers.length) setError("Nenhum produto encontrado para os filtros atuais.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Falha inesperada ao buscar ofertas.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 border-b border-line pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.16em] text-brand">Afiliado Shopee</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-black leading-tight text-ink sm:text-5xl">
            Busque ofertas e envie links afiliados pelo WhatsApp
          </h1>
        </div>
        <div className="rounded-lg border border-line bg-white px-4 py-3 text-sm text-muted shadow-sm">
          {offers.length} produtos carregados
        </div>
      </header>

      <SearchFilters categories={categories} filters={filters} busy={busy} onChange={setFilters} onSubmit={() => search(true)} />

      {error ? (
        <div className="rounded-lg border border-[#efb3a5] bg-[#fff0ec] p-4 text-sm font-semibold text-[#8a2d19]">{error}</div>
      ) : null}

      <OfferGrid offers={offers} loading={busy} />

      {hasMore && offers.length > 0 ? (
        <div className="flex justify-center">
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-ink px-5 font-bold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
            disabled={busy}
            type="button"
            onClick={() => search(false)}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Carregar mais
          </button>
        </div>
      ) : null}
    </main>
  );
}

function buildRequestBody(filters: SearchFiltersState, pageState: { loadedIds: string[]; page: number; planIndex: number }) {
  const categoryId = filters.categoryId === "__custom__" ? filters.customCategoryId : filters.categoryId;
  return {
    keyword: filters.keyword,
    categoryId,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    minDiscount: filters.minDiscount,
    minRating: filters.minRating,
    onlyDiscounted: filters.onlyDiscounted,
    sortMode: filters.sortMode,
    limit: Number(filters.limit),
    page: pageState.page,
    planIndex: pageState.planIndex,
    loadedIds: pageState.loadedIds,
  };
}

function mergeOffers(current: AffiliateOffer[], incoming: AffiliateOffer[]): AffiliateOffer[] {
  const seen = new Set(current.map((offer) => offer.id));
  const next = [...current];
  for (const offer of incoming) {
    if (seen.has(offer.id)) continue;
    seen.add(offer.id);
    next.push(offer);
  }
  return next;
}
