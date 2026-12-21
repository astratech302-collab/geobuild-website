import { AI_SEO_ENABLED, ORG_NAME } from "@/config/site";

const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: AI_SEO_ENABLED
    ? "Geobuild — Be the Brand AI Recommends"
    : "Geobuild — Self-Improving Storefronts for Shopify",
};

/**
 * Build consistent page metadata with canonical + Open Graph + Twitter fields.
 *
 * Next.js shallow-merges `openGraph` between `layout.js` and `page.js`, so
 * every page that sets `openGraph.url` must also preserve `siteName`, `locale`,
 * `type`, and `images` so the root `opengraph-image` is not dropped on child routes.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  openGraph: extraOg,
}) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: ORG_NAME,
      locale: "en_US",
      url: path,
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
      ...extraOg,
    },
    twitter: {
      card: "summary_large_image",
      site: "@geobuildai",
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}
