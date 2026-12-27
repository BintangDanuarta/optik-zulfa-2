"use client";

import { useRef } from "react";
import { MotionConfig, motion, useScroll, useReducedMotion, useTransform } from "motion/react";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll({ trackContentSize: true });
  return <motion.div className="scroll-progress-bar" style={{ scaleX: scrollYProgress }} aria-hidden="true" />;
}

export function ParallaxPhoto({ children, reverse = false }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
    trackContentSize: true,
  });
  const y = useTransform(scrollYProgress, [0, 1], reverse ? ["8%", "-8%"] : ["-8%", "8%"]);
  return (
    <span ref={ref} className="parallax-frame">
      <motion.span className="parallax-layer" style={reduced ? undefined : { y }}>
        {children}
      </motion.span>
    </span>
  );
}

export function Reveal({ children, delay = 0, y = 26, className = "", style }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={style}
      initial={reduced ? false : { opacity: 0.35, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.62, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function BentoInteractiveCard({ children, className = "", delay = 0 }) {
  const reduced = useReducedMotion();
  function handlePointerMove(event) {
    if (reduced || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    event.currentTarget.style.setProperty("--mx", `${x}px`);
    event.currentTarget.style.setProperty("--my", `${y}px`);
  }

  return (
    <motion.article
      className={`bento-card bento-interactive ${className}`}
      onPointerMove={handlePointerMove}
      initial={reduced ? false : { opacity: 0.45, y: 54, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.55, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.article>
  );
}
