import type { Metadata } from "next";
import Script from "next/script";
import { Nunito, Noto_Sans_Devanagari, Noto_Sans_Telugu } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ShopProvider } from "@/components/shop-context";
import { parseLang, t } from "@/lib/i18n";
import { headerState } from "@/lib/session";
import "./globals.css";
import { cookies } from "next/headers";

const nunito = Nunito({ subsets: ["latin"], weight: ["600", "700", "800", "900"], variable: "--font-nunito" });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["600", "700"], variable: "--font-dev" });
const telugu = Noto_Sans_Telugu({ subsets: ["telugu"], weight: ["600", "700"], variable: "--font-tel" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.RB_BASE_URL || "http://localhost:3000"),
  title: { default: "Rangbaaz", template: "%s · Rangbaaz" },
  description: "Rangbaaz is a local clothing atelier for Indian and western wear. Prices in INR, GST included. Demo checkout only.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const lang = parseLang(jar.get("rb_lang")?.value);
  const { user, count } = await headerState();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: "Rangbaaz",
    url: process.env.RB_BASE_URL || "http://localhost:3000",
    currenciesAccepted: "INR",
    founder: { "@type": "Person", name: "Gnaneshwar Pabbathi" },
  };

  return (
    <html lang={lang} suppressHydrationWarning className={`${nunito.variable} ${devanagari.variable} ${telugu.variable}`}>
      <body>
        <Script id="rb-theme" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem('rb-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}`}
        </Script>
        <a className="skip" href="#content">
          {t(lang, "a11y.skip")}
        </a>
        <ShopProvider initialCount={count} lang={lang}>
          <Header userName={user?.name} isAdmin={user?.role === "admin"} />
          <main id="content">{children}</main>
          <Footer />
        </ShopProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
