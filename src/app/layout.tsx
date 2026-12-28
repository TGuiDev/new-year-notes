import type { Metadata, Viewport } from "next";
import { Albert_Sans, Caveat, Shantell_Sans, Shrikhand, Special_Elite } from "next/font/google";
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
const description = `Deixe uma mensagem para ${site.year}. Ela fica colada no mural, para todo mundo ver.`;

export const metadata: Metadata = {
  title: { default: title, template: `%s · ${title}` },
  description,
  openGraph: { title, description, locale: "pt_BR", type: "website" },
};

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
