import { describe, expect, it } from "vitest";
import { WhatsAppOfferMessageComposer } from "./whatsapp-offer-message-composer";

describe("WhatsAppOfferMessageComposer", () => {
  it("generates a message and an encoded WhatsApp URL", () => {
    const composer = new WhatsAppOfferMessageComposer();
    const message = composer.compose({
      id: "1",
      itemId: "1",
      name: "Air fryer teste",
      imageUrl: "",
      price: 199.9,
      priceMin: null,
      priceMax: null,
      discountRate: 30,
      rating: 4.8,
      commissionRate: 8.5,
      affiliateLink: "https://s.shopee.com.br/abc",
      productLink: "https://shopee.com.br/p",
      shopName: "Loja teste",
      productCategoryIds: [],
    });

    expect(message.startsWith("🔥 OFERTA!")).toBe(true);
    expect(message).toContain("Air fryer teste");
    expect(message).toContain("R$");
    expect(message).toContain("💰 Preco:");
    expect(message).toContain("😱 Desconto:");
    expect(message).toContain("30% OFF");
    expect(message).toContain("Garanta aqui:");
    expect(message).not.toContain("Imagem do produto");
    expect(message).not.toContain("Link da oferta");
    expect(message).not.toContain("#ANUNCIO");
    expect(message).toContain("https://s.shopee.com.br/abc");
    expect(composer.buildWhatsAppUrl(message)).toBe(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`);
  });
});
