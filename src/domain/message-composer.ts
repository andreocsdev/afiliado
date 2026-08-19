import type { AffiliateOffer } from "./affiliate-offer";

export interface MessageComposer {
  compose(offer: AffiliateOffer): string;
  buildWhatsAppUrl(message: string): string;
}
