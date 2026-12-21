/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === "development";

const cspHeader = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://api.geobuild.in https://assets.calendly.com https://cdn.mxpnl.com`,
  "style-src 'self' 'unsafe-inline' https://assets.calendly.com",
  "img-src 'self' data: blob: https://geobuild-admin-config.s3.ap-south-1.amazonaws.com https://images.unsplash.com",
  "font-src 'self' data:",
  "connect-src 'self' https://api.geobuild.in https://api-js.mixpanel.com https://api.mixpanel.com https://cdn.mxpnl.com https://calendly.com",
  "frame-src https://calendly.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "geobuild-admin-config.s3.ap-south-1.amazonaws.com",
        pathname: "/assets/website_assets/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          {
            key: "Content-Security-Policy",
            value: cspHeader,
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
  // Legal pages were first published at /privacy and /terms.
  async redirects() {
    return [
      // Canonicalize www.geobuild.in -> geobuild.in with a permanent 301 redirect.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.geobuild.in" }],
        destination: "https://geobuild.in/:path*",
        statusCode: 301,
      },
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
      { source: "/terms", destination: "/terms-and-conditions", permanent: true },
      // Hidden SEO service and agent pages point to AI Visibility. Blog posts link to some.
      // Temporary on purpose: remove these if AI_SEO_ENABLED is switched back on.
      ...["/services/ai-seo", "/services/technical-seo", "/agents/:slug"].map(
        (source) => ({ source, destination: "/products/ai-visibility", permanent: false })
      ),
    ];
  },
};

export default nextConfig;
