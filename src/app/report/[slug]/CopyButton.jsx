"use client";

import { useState } from "react";

export default function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="h-10 rounded-full bg-surface-ink px-5 text-sm font-medium text-white transition hover:opacity-90"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
