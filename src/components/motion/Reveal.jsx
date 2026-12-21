"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll-triggered fade-up reveal using native IntersectionObserver + CSS
 * transitions (fade in + translateY(22px) -> 0 when ~8% in view).
 *
 * Respects prefers-reduced-motion (content shown immediately, no animation).
 *
 * Props: delay (ms), as (element/component), plus any element props.
 */
export default function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
  style,
  ...rest
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      el.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
            observer.unobserve(el);
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const mergedStyle =
    delay > 0 ? { transitionDelay: `${delay}ms`, ...style } : style;

  return (
    <Tag ref={ref} className={`reveal ${className}`} style={mergedStyle} {...rest}>
      {children}
    </Tag>
  );
}
