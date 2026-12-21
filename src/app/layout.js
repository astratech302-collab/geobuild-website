import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ThemeVars from "@/components/theme/ThemeVars";
import MixpanelProvider from "@/components/analytics/MixpanelProvider";
import { BookDemoProvider } from "@/components/demo/BookDemoProvider";
import AnnouncementBanner from "@/components/layout/AnnouncementBanner";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import JsonLd from "@/components/seo/JsonLd";
import ScrollToTop from "@/components/util/ScrollToTop";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import { SITE_URL, AI_SEO_ENABLED, ORG_NAME, ORG_DESCRIPTION, GEOBUILD_SCRIPT_URL } from "@/config/site";

const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  // metadataBase lets every page emit an absolute canonical from a relative
  // `alternates.canonical` path (see each page's metadata).
  metadataBase: new URL(SITE_URL),
  title: AI_SEO_ENABLED
    ? "Geobuild — Be the Brand AI Recommends | AEO, GEO & SEO"
    : "Geobuild — Self-Improving Storefronts for Shopify",
  description: AI_SEO_ENABLED
    ? "Geobuild runs GEO and SEO with a team of AI agents — and a human strategist who makes the final call. Get cited on ChatGPT, Claude, Gemini and Perplexity."
    : ORG_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: ORG_NAME,
    locale: "en_US",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    site: "@geobuildai",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Geobuild experiments. First in the head so it asks early; `async` keeps the page from waiting on it. */}
        {GEOBUILD_SCRIPT_URL && <script async src={GEOBUILD_SCRIPT_URL} />}
      </head>
      <body className="min-h-full flex flex-col">
        {/* Site-wide structured data (present on every page). Per-page types are
            added by the individual pages. */}
        <JsonLd schema={[organizationSchema(), websiteSchema()]} />
        <ScrollToTop />
        <ThemeVars />
        <MixpanelProvider />
        <BookDemoProvider>
          {/* "New: CRO" banner is stale now that CRO is the whole product. Re-enable by flipping AI_SEO_ENABLED. */}
          {AI_SEO_ENABLED && <AnnouncementBanner />}
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </BookDemoProvider>
      </body>
    </html>
  );
}
