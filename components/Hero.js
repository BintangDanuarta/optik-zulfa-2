"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { quickWhatsApp } from "../data/store";
import { trackEvent } from "../lib/tracking";

const photo = {
  src: "/images/store/hero-etalase.webp",
  fill: true,
  quality: 90,
  sizes: "(max-aspect-ratio: 1/1) 130svh, 100vw",
};

export default function Hero() {
  const heroRef = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "34%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.16]);
  const lensScale = useTransform(scrollYProgress, [0, 0.7], [1, 1.65]);
  const lensOpacity = useTransform(scrollYProgress, [0, 0.22, 0.58], [1, 1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-36%"]);
  const titleOpacity = useTransform(scrollYProgress, [0.42, 0.65], [1, 0]);

  return (
    <section id="beranda" ref={heroRef} className="hero-grand" aria-labelledby="hero-heading">
      <motion.div className="hero-bg-media" style={reduced ? undefined : { y, scale }}>
        <Image {...photo} alt="Etalase kacamata Optik Zulfa 2 di Serang Baru, Bekasi" priority />
        <motion.div
          aria-hidden="true"
          className="hero-optic"
          style={reduced ? undefined : { scale: lensScale, opacity: lensOpacity }}
        >
          <div className="hero-magnifier">
            <Image {...photo} alt="" loading="eager" />
          </div>
        </motion.div>
      </motion.div>
      <div className="hero-scrim" aria-hidden="true" />

      <div className="container hero-grand-inner">
        <motion.h1
          id="hero-heading"
          style={reduced ? undefined : { y: titleY, opacity: titleOpacity }}
        >
          <span>Kacamata lengkap,</span>{" "}
          <span>mulai Rp150.000.</span>
        </motion.h1>

        <div className="hero-grand-bottom">
          <p className="hero-grand-lead">
            <strong className="hero-since">Sejak 2015</strong>, Optik Zulfa 2 melayani warga Serang Baru,
            Bekasi. Periksa mata gratis, pilih bingkai dan lensa, lalu kami bantu siapkan berkas
            reimburse kantor.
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
        </div>
      </div>
    </section>
  );
}
