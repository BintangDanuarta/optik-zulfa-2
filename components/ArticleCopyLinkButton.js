"use client";

import { useState } from "react";

export default function ArticleCopyLinkButton({ url }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const targetUrl =
      typeof window !== "undefined" ? window.location.href : url;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(targetUrl);
      } else {
        const input = document.createElement("input");
        input.value = targetUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      className="article-copy-btn"
      onClick={handleCopy}
      aria-live="polite"
    >
      {copied ? "Tautan tersalin" : "Salin tautan artikel"}
    </button>
  );
}
