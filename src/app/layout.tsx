import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { connection } from "next/server";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { Navbar } from "@/components/layout/Navbar";
import { SITE } from "@/config/site";
import "./globals.css";

/* Fontes da marca, servidas do próprio site (nada de Google Fonts remoto). */
const chakra = localFont({
  src: [
    { path: "../fonts/ChakraPetch-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ChakraPetch-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ChakraPetch-600.woff2", weight: "600", style: "normal" },
    { path: "../fonts/ChakraPetch-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-chakra",
  display: "swap",
});

const jersey = localFont({
  src: "../fonts/Jersey10-Regular.woff2",
  variable: "--font-jersey",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s — ${SITE.name}` },
  description: SITE.description,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: [{ url: "/assets/brand/social.png", width: 1200, height: 630, alt: "Marca RIVALY" }],
  },
  twitter: { card: "summary_large_image", images: ["/assets/brand/social.png"] },
};

export const viewport: Viewport = { themeColor: "#050505", colorScheme: "dark" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // O CSP usa um nonce novo a cada requisição (src/proxy.ts), então as
  // páginas são renderizadas por requisição, nunca pré-geradas.
  await connection();

  return (
    <html lang="pt-BR" className={`${chakra.variable} ${jersey.variable}`}>
      <body>
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:bg-primary focus:px-4 focus:font-semibold focus:text-ink"
        >
          Pular para o conteúdo
        </a>
        <Navbar />
        <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-7xl px-4 pt-8 pb-8 focus:outline-none md:px-8 md:pt-12">
          {children}
        </main>
        <Footer />
        <MobileNav />
      </body>
    </html>
  );
}
