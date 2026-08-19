"use client";

import { ExternalLink, Image as ImageIcon, Send, Star } from "lucide-react";
import { useState } from "react";
import type { AffiliateOffer } from "@/domain/affiliate-offer";
import { WhatsAppOfferMessageComposer, formatOfferPrice } from "@/application/whatsapp-offer-message-composer";
import { formatCurrency, formatPercentage } from "@/lib/formatters";

const composer = new WhatsAppOfferMessageComposer();

type OfferCardProps = {
  offer: AffiliateOffer;
};

export function OfferCard({ offer }: OfferCardProps) {
  const [isSharing, setIsSharing] = useState(false);
  const message = composer.compose(offer);
  const estimatedEarning = formatEstimatedEarning(offer);

  async function sendToWhatsApp() {
    setIsSharing(true);
    const whatsappWindow = window.open("about:blank", "_blank");

    try {
      const sharedWithImage = await tryShareWithImage(offer, message);
      if (sharedWithImage) {
        whatsappWindow?.close();
        return;
      }

      await tryCopyImageToClipboard(offer.imageUrl, offer.id);
      openWhatsApp(composer.buildWhatsAppUrl(message), whatsappWindow);
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="relative aspect-square bg-[#eef5f1]">
        {offer.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="h-full w-full object-cover" src={offer.imageUrl} alt={offer.name} loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted">
            <ImageIcon className="h-9 w-9" />
          </div>
        )}
        {offer.discountRate ? (
          <span className="absolute bottom-2 right-2 rounded-full bg-brand px-2.5 py-1 text-xs font-black text-white">
            {formatPercentage(offer.discountRate)} OFF
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3">
        <div>
          <h2 className="line-clamp-3 min-h-[60px] text-sm font-black leading-5 text-ink">{offer.name}</h2>
          <p className="mt-2 text-xl font-black text-[#c93c21]">{formatOfferPrice(offer) || "Preco indisponivel"}</p>
          {estimatedEarning ? (
            <p className="mt-1 text-sm font-black text-leaf">Ganho estimado {estimatedEarning}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-semibold text-muted">
          {offer.rating ? (
            <Badge>
              <Star className="h-3.5 w-3.5 fill-[#f5b301] text-[#f5b301]" />
              {offer.rating.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
            </Badge>
          ) : null}
          {offer.commissionRate ? <Badge>Comissão {formatPercentage(offer.commissionRate)}</Badge> : null}
        </div>

        {offer.shopName ? <p className="text-xs text-muted">{offer.shopName}</p> : null}

        <div className="mt-auto grid grid-cols-1 gap-2">
          <a className="action-primary" href={offer.affiliateLink || offer.productLink} target="_blank" rel="noreferrer">
            <ExternalLink className="h-4 w-4" />
            Abrir oferta
          </a>
          <button className="action-whatsapp" type="button" disabled={isSharing} onClick={sendToWhatsApp}>
            <Send className="h-4 w-4" />
            {isSharing ? "Preparando..." : "Enviar WhatsApp"}
          </button>
        </div>
      </div>
    </article>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1 rounded-full bg-[#f1f4f3] px-2 py-1">{children}</span>;
}

function openWhatsApp(url: string, targetWindow: Window | null): void {
  if (targetWindow && !targetWindow.closed) {
    targetWindow.location.href = url;
    return;
  }

  const opened = window.open(url, "_blank", "noopener");
  if (!opened) window.location.href = url;
}

async function tryShareWithImage(offer: AffiliateOffer, message: string): Promise<boolean> {
  if (!offer.imageUrl || !navigator.share || !navigator.canShare) return false;

  try {
    const file = await fetchImageFile(offer.imageUrl, offer.id);
    const shareData: ShareData = {
      title: offer.name,
      text: message,
      files: [file],
    };

    if (!navigator.canShare(shareData)) return false;
    await navigator.share(shareData);
    return true;
  } catch {
    return false;
  }
}

async function fetchImageFile(imageUrl: string, offerId: string): Promise<File> {
  const response = await fetch(imageUrl);
  if (!response.ok) throw new Error("Nao foi possivel baixar a imagem.");

  const blob = await response.blob();
  const extension = getImageExtension(blob.type);
  return new File([blob], `oferta-shopee-${offerId}.${extension}`, {
    type: blob.type || "image/jpeg",
  });
}

function getImageExtension(contentType: string): string {
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  return "jpg";
}

async function tryCopyImageToClipboard(imageUrl: string, offerId: string): Promise<boolean> {
  if (!imageUrl || !navigator.clipboard || typeof ClipboardItem === "undefined") return false;

  try {
    const file = await fetchImageFile(imageUrl, offerId);
    await navigator.clipboard.write([
      new ClipboardItem({
        [file.type]: file,
      }),
    ]);
    return true;
  } catch {
    return false;
  }
}

function formatEstimatedEarning(offer: AffiliateOffer): string {
  if (!offer.commissionRate) return "";

  if (offer.priceMin != null && offer.priceMax != null && offer.priceMin !== offer.priceMax) {
    return `${formatCurrency(calculateCommission(offer.priceMin, offer.commissionRate))} - ${formatCurrency(
      calculateCommission(offer.priceMax, offer.commissionRate),
    )}`;
  }

  if (offer.price == null) return "";
  return formatCurrency(calculateCommission(offer.price, offer.commissionRate));
}

function calculateCommission(price: number, commissionRate: number): number {
  return price * (commissionRate / 100);
}
