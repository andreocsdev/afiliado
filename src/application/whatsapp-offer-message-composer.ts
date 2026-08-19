import type { AffiliateOffer } from "@/domain/affiliate-offer";
import type { MessageComposer } from "@/domain/message-composer";
import { formatCurrency, formatPercentage } from "@/lib/formatters";

export class WhatsAppOfferMessageComposer implements MessageComposer {
  compose(offer: AffiliateOffer): string {
    const link = offer.affiliateLink || offer.productLink;
    const discount = offer.discountRate ? `\nDesconto: ${formatPercentage(offer.discountRate)} OFF` : "";
    const price = formatOfferPrice(offer) || "Confira o preco no link";

    return [
      "Oferta Shopee",
      "",
      offer.name,
      "",
      `Preco: ${price}${discount}`,
      "",
      "Link da oferta:",
      link,
      "",
      "Oferta sujeita a alteracao.",
      "#ANUNCIO",
    ].join("\n");
  }

  buildWhatsAppUrl(message: string): string {
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  }
}

export function formatOfferPrice(offer: AffiliateOffer): string {
  if (offer.priceMin != null && offer.priceMax != null && offer.priceMin !== offer.priceMax) {
    return `${formatCurrency(offer.priceMin)} - ${formatCurrency(offer.priceMax)}`;
  }
  return formatCurrency(offer.price);
}
