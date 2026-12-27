"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export default function VisitTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef("");

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    const payload = JSON.stringify({ type: "pageview", path: pathname });
    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/visit", blob);
      } else {
        fetch("/api/visit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Ignore silent analytics failures
    }
  }, [pathname]);

  return null;
}
