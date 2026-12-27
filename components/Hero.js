"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { quickWhatsApp } from "../data/store";
import { trackEvent } from "../lib/tracking";

const EASE = [0.22, 1, 0.36, 1];

export default function Hero() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.3]);

  return (
    <section id="beranda" ref={heroRef} className="hero-grand hero-fullscreen" aria-labelledby="hero-heading">
      <motion.div className="hero-bg-media" style={{ y: bgY, scale: bgScale }}>
        <Image
          src="/images/store/hero-etalase.webp"
          alt="Etalase koleksi bingkai kacamata Optik Zulfa 2"
          fill
          priority
          quality={90}
          sizes="100vw"
        />
      </motion.div>
      <div className="hero-scrim" aria-hidden="true" />

      <motion.div className="container hero-grand-inner" style={{ y: copyY, opacity: copyOpacity }}>
        <motion.h1
          id="hero-heading"
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EASE }}
        >
          Penglihatan jernih, mulai Rp150.000.
        </motion.h1>

        <motion.div
          className="hero-grand-bottom"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.14, ease: EASE }}
        >
          <p className="hero-grand-lead">
            <strong className="hero-since">Sejak 2015</strong> melayani periksa mata gratis di
            tempat, pilihan lensa Blueray hingga Bluecromic, serta kelengkapan dokumen reimburse
            asuransi perusahaan.
          </p>

          <div className="hero-actions">
            <motion.a
              href={quickWhatsApp.general}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => trackEvent("whatsapp_click", { intent: "hero_booking" })}
            >
              Booking Periksa
            </motion.a>
            <Link href="/jelajah-3d" className="btn btn-ghost-dark">
              Jelajahi Ruang 3D
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
