import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Afiliado Shopee",
  description: "Busque ofertas afiliadas da Shopee e envie mensagens prontas pelo WhatsApp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
