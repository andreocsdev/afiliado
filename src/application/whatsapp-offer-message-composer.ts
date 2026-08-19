import type { AffiliateOffer } from "@/domain/affiliate-offer";
import type { MessageComposer } from "@/domain/message-composer";
import { formatCurrency, formatPercentage } from "@/lib/formatters";

export class WhatsAppOfferMessageComposer implements MessageComposer {
  compose(offer: AffiliateOffer): string {
    const link = offer.affiliateLink || offer.productLink;
    const discount = offer.discountRate
      ? `\n😱 ${formatPercentage(offer.discountRate)} OFF`
      : "";
    const price = formatOfferPrice(offer) || "Confira o preço no link";

    return [
      "🔥 OFERTA!",
      "",
      offer.name,
      "",
      `💰 ${price}${discount}`,
      "",
      "Garanta aqui:",
      link,
      "",
      "Oferta sujeita a alteração.",
    ].join("\n");
  }

  buildWhatsAppUrl(message: string): string {
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  }
}

export function formatOfferPrice(offer: AffiliateOffer): string {
  if (
    offer.priceMin != null &&
    offer.priceMax != null &&
    offer.priceMin !== offer.priceMax
  ) {
    return `${formatCurrency(offer.priceMin)} - ${formatCurrency(offer.priceMax)}`;
  }
  return formatCurrency(offer.price);
}
