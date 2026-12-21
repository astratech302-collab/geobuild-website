import { SITE_URL } from "@/config/site";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/report/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
