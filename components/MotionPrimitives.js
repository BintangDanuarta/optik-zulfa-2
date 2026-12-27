"use client";

import { MotionConfig, motion, useScroll, useSpring } from "motion/react";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return <motion.div className="scroll-progress-bar" style={{ scaleX }} aria-hidden="true" />;
}

export function Reveal({ children, delay = 0, y = 26, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.62, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function BentoInteractiveCard({ children, className = "", delay = 0 }) {
  function handlePointerMove(event) {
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
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.55, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.article>
  );
}
