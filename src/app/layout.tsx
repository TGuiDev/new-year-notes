import type { Metadata, Viewport } from "next";
import { Albert_Sans, Caveat, Shantell_Sans, Shrikhand, Special_Elite } from "next/font/google";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Toaster } from "@/components/base/toast/toast";
import { site } from "@/shared/config/site";
import "@/styles/globals.css";

const albert = Albert_Sans({ variable: "--font-inter", subsets: ["latin"] });
const shrikhand = Shrikhand({ variable: "--font-shrikhand", subsets: ["latin"], weight: "400" });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });
const shantell = Shantell_Sans({ variable: "--font-shantell", subsets: ["latin"] });
const elite = Special_Elite({ variable: "--font-elite", subsets: ["latin"], weight: "400" });

const title = `Mural de ano novo${site.ownerName ? ` de ${site.ownerName}` : ""}`;
const invitation = `Deixe uma mensagem para ${site.ownerName ? `${site.ownerName} em` : "o meu"} ${site.year}`;
const description = "Escreva um recado, escolha a cor do papel e cole no mural de ano novo.";

/** Endereço público do site, que os links de compartilhamento exigem por completo. */
async function siteUrl() {
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "localhost";
  // Túneis e proxies costumam repassar http por dentro; por fora, o mural é sempre https.
  const url = `${/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https"}://${host}`;
  return new URL(URL.canParse(url) ? url : "http://localhost");
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: await siteUrl(),
    title: { default: title, template: `%s · ${title}` },
    description,
    openGraph: { title: invitation, description, siteName: title, url: "/", locale: "pt_BR", type: "website" },
    twitter: { card: "summary_large_image", title: invitation, description },
  };
}

export const viewport: Viewport = { themeColor: "#2437a8" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Cada visita recebe um nonce de CSP próprio, então nada é pré-renderizado.
  await connection();
  const fonts = [albert, shrikhand, caveat, shantell, elite].map((f) => f.variable).join(" ");
  return (
    <html lang="pt-BR" className={`${fonts} dark antialiased`}>
      <body className="min-h-dvh font-sans text-creme">
        {children}
        <Toaster position="bottom-center" aria-label="Avisos" closeLabel="Fechar aviso" />
      </body>
    </html>
  );
}
