"use client";

import { useEffect } from "react";
import { MIXPANEL_TOKEN } from "@/config/site";
import { initMixpanel } from "@/lib/track";

/**
 * Initializes Mixpanel lazily on the client after the browser becomes idle
 * (or after a short fallback delay), keeping `mixpanel-browser` + Session Replay
 * off the critical initial hydration path.
 *
 * Only runs in production builds — `npm run dev` (NODE_ENV="development")
 * is skipped so local traffic never pollutes real analytics or burns
 * session-replay quota. Amplify's `npm run build` sets NODE_ENV="production".
 *
 * Renders nothing. Mounted once in the root layout.
 */
export default function MixpanelProvider() {
  useEffect(() => {
    if (!MIXPANEL_TOKEN || process.env.NODE_ENV !== "production") return;

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => void initMixpanel(), {
        timeout: 2500,
      });
      return () => window.cancelIdleCallback(id);
    }

    const id = window.setTimeout(() => void initMixpanel(), 1500);
    return () => window.clearTimeout(id);
  }, []);

  return null;
}
