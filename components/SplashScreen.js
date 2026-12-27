"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const EASE = [0.22, 1, 0.36, 1];
const MIN_DISPLAY_MS = 480;
const MAX_WAIT_MS = 2600;

export default function SplashScreen() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname && pathname.startsWith("/admin"));
  const [visible, setVisible] = useState(!isAdminRoute);
  const [progress, setProgress] = useState(24);

  useEffect(() => {
    if (isAdminRoute || !visible) return undefined;

    let finished = false;
    const startedAt = Date.now();
    const timers = [];

    const tick1 = setTimeout(() => setProgress((p) => Math.max(p, 58)), 160);
    const tick2 = setTimeout(() => setProgress((p) => Math.max(p, 84)), 420);
    timers.push(tick1, tick2);

    const dismiss = () => {
      if (finished) return;
      finished = true;
      setProgress(100);
      const elapsed = Date.now() - startedAt;
      const waitRemaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
      const hideTimer = setTimeout(() => setVisible(false), waitRemaining + 180);
      timers.push(hideTimer);
    };

    const maxTimer = setTimeout(dismiss, MAX_WAIT_MS);
    timers.push(maxTimer);

    const waitForWindowLoad = new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        window.addEventListener("load", resolve, { once: true });
      }
    });

    const waitForFonts =
      typeof document.fonts?.ready?.then === "function"
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    Promise.all([waitForWindowLoad, waitForFonts]).then(dismiss);

    return () => {
      finished = true;
      timers.forEach((id) => clearTimeout(id));
      window.removeEventListener("load", dismiss);
    };
  }, [isAdminRoute, visible]);

  if (isAdminRoute) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="oz-splash"
          role="status"
          aria-live="polite"
          aria-label="Memuat halaman Optik Zulfa 2"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.42, ease: EASE }}
        >
          <motion.div
            className="oz-splash-inner"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <Image
              src="/images/logo-optik-zulfa-2-white.png"
              alt="Optik Zulfa 2"
              width={186}
              height={52}
              className="oz-splash-logo"
              priority
            />
            <div className="oz-splash-track" aria-hidden="true">
              <motion.span
                className="oz-splash-fill"
                initial={{ width: "16%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.35, ease: EASE }}
              />
            </div>
            <p className="oz-splash-caption">Memuat etalase &amp; ruang optik...</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
