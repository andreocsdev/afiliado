"use client";

import type { AffiliateOffer } from "@/domain/affiliate-offer";
import { OfferCard } from "./offer-card";

type OfferGridProps = {
  offers: AffiliateOffer[];
  loading?: boolean;
};

export function OfferGrid({ loading = false, offers }: OfferGridProps) {
  if (loading && !offers.length) {
    return (
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Carregando ofertas">
        <OfferCardSkeleton />
        <OfferCardSkeleton />
        <OfferCardSkeleton />
        <OfferCardSkeleton />
      </section>
    );
  }

  if (!offers.length) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-white p-8 text-center">
        <p className="text-lg font-bold text-ink">Nenhuma oferta carregada ainda</p>
        <p className="mt-2 text-sm text-muted">Use os filtros acima para buscar produtos afiliados da Shopee.</p>
      </div>
    );
  }

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-live="polite">
      {offers.map((offer) => (
        <OfferCard key={offer.id} offer={offer} />
      ))}
      {loading ? (
        <>
          <OfferCardSkeleton />
          <OfferCardSkeleton />
          <OfferCardSkeleton />
          <OfferCardSkeleton />
        </>
      ) : null}
    </section>
  );
}

function OfferCardSkeleton() {
  return (
    <article className="overflow-hidden rounded-lg border border-line bg-white shadow-sm" aria-hidden="true">
      <div className="aspect-square animate-pulse bg-[#e8efeb]" />
      <div className="space-y-3 p-3">
        <div className="h-4 w-11/12 animate-pulse rounded bg-[#e8efeb]" />
        <div className="h-4 w-8/12 animate-pulse rounded bg-[#e8efeb]" />
        <div className="h-7 w-5/12 animate-pulse rounded bg-[#e8efeb]" />
        <div className="flex gap-2">
          <div className="h-6 w-16 animate-pulse rounded-full bg-[#e8efeb]" />
          <div className="h-6 w-24 animate-pulse rounded-full bg-[#e8efeb]" />
        </div>
        <div className="h-10 animate-pulse rounded-lg bg-[#e8efeb]" />
        <div className="h-10 animate-pulse rounded-lg bg-[#e8efeb]" />
      </div>
    </article>
  );
}
