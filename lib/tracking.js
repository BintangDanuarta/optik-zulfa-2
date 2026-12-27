"use client";

// Sends optional conversion events to GA4/Google Ads, Meta Pixel, and internal visit stats.
export function trackEvent(eventName, params = {}) {
  if (typeof window === "undefined") return;

  if (eventName === "whatsapp_click") {
    try {
      const payload = JSON.stringify({ type: "whatsapp", path: window.location.pathname || "/" });
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon("/api/visit", new Blob([payload], { type: "application/json" }));
      } else {
        fetch("/api/visit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Ignore silent analytics errors
    }
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
    const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
    const adsLabel = process.env.NEXT_PUBLIC_GOOGLE_ADS_WA_LABEL;
    if (eventName === "whatsapp_click" && adsId && adsLabel) {
      window.gtag("event", "conversion", { send_to: `${adsId}/${adsLabel}` });
    }
  }

  if (typeof window.fbq === "function") {
    if (eventName === "whatsapp_click") {
      window.fbq("track", "Contact", { content_name: params.intent || "whatsapp" });
    } else if (eventName === "maps_click") {
      window.fbq("track", "FindLocation", { content_name: "optik_zulfa_2" });
    } else {
      window.fbq("trackCustom", eventName, params);
    }
  }
}
