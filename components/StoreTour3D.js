"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useCallback, useRef, useState } from "react";
import spaceData from "../data/store-space.json";
import { quickWhatsApp } from "../data/store";
import { trackEvent } from "../lib/tracking";
import { Reveal } from "./MotionPrimitives";

const OptikBoutiqueEngine = dynamic(() => import("./OptikBoutiqueEngine"), {
  ssr: false,
  loading: () => (
    <div className="tour-loading" role="status">
      <p>Memuat ruang 3D Optik Zulfa 2...</p>
    </div>
  ),
});

const CHAPTERS = spaceData.chapters;
const SPOTS = spaceData.spots;

function getSpotDestination(ctaType) {
  if (ctaType === "visionTest") {
    return { href: "#tes-mata", external: false, intent: "home3d_to_vision_test" };
  }
  if (ctaType === "catalog") {
    return { href: "#koleksi", external: false, intent: "home3d_to_catalog" };
  }
  if (ctaType === "promoPage") {
    return { href: "/promo-150rb", external: false, intent: "home3d_to_promo" };
  }
  return { href: quickWhatsApp.periksaGratis, external: true, intent: "home3d_to_book_exam" };
}

export default function StoreTour3D() {
  const scrollProgressRef = useRef(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const stageRef = useRef(null);
  const nearStage = useInView(stageRef, { once: true, margin: "450px 0px" });
  const reduced = useReducedMotion();
  const manual = useRef(false);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center center"],
  });
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (reduced || manual.current) return;
    scrollProgressRef.current = progress / (CHAPTERS.length - 1);
    setActiveIdx(progress < 0.5 ? 0 : 1);
  });
  const pinRefs = useRef({});
  const [activeSpotId, setActiveSpotId] = useState(null);
  const [freeOrbit, setFreeOrbit] = useState(false);

  const selectChapter = useCallback((idx) => {
    manual.current = true;
    setFreeOrbit(false);
    setActiveSpotId(null);
    setActiveIdx(idx);
    scrollProgressRef.current = idx / (CHAPTERS.length - 1);
    trackEvent("tour_3d_chapter", { zone: CHAPTERS[idx]?.id });
  }, []);

  const selectSpot = useCallback((spotId) => {
    manual.current = true;
    setFreeOrbit(false);
    setActiveSpotId(spotId);
    const chapIdx = CHAPTERS.findIndex((c) => c.spotId === spotId);
    if (chapIdx >= 0) {
      setActiveIdx(chapIdx);
      scrollProgressRef.current = chapIdx / (CHAPTERS.length - 1);
    }
    trackEvent("tour_3d_spot", { spot: spotId });
  }, []);

  const activeSpot = SPOTS.find((s) => s.id === activeSpotId) || null;
  const spotAction = activeSpot ? getSpotDestination(activeSpot.ctaType) : null;

  return (
    <section id="jelajah-toko" className="home3d-section" aria-labelledby="tour-heading">
      <div className="container">
        <Reveal className="home3d-head">
          <div style={{ display: "grid", gap: 10, maxWidth: 640 }}>
            <h2 id="tour-heading">Masuk ke ruang kami sebelum datang.</h2>
            <p>
              Klik tanda + pada etalase, meja periksa, atau lembar periksa untuk langsung menuju
              layanan terkait, atau buka tur scroll layar penuh.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              className={freeOrbit ? "btn btn-primary" : "btn btn-secondary"}
              aria-pressed={freeOrbit}
              onClick={() => {
                setActiveSpotId(null);
                manual.current = true;
                setFreeOrbit((prev) => !prev);
              }}
            >
              {freeOrbit ? "Mode Putar Aktif" : "Putar Bebas"}
            </button>
            <Link href="/jelajah-3d" className="btn btn-dark">
              Tur Scroll Layar Penuh
            </Link>
          </div>
        </Reveal>

        <div ref={stageRef} className="home3d-stage">
          {nearStage && <OptikBoutiqueEngine
            scrollProgressRef={scrollProgressRef}
            activeSpotId={activeSpotId}
            freeOrbit={freeOrbit}
            playIntro={false}
            onSelectSpot={selectSpot}
            pinRefs={pinRefs}
          />}

          {!freeOrbit && (
            <div className="fs3d-pins-layer">
              {SPOTS.map((spot) => (
                <button
                  key={spot.id}
                  ref={(el) => {
                    pinRefs.current[spot.id] = el;
                  }}
                  type="button"
                  className={activeSpotId === spot.id ? "fs3d-pin active" : "fs3d-pin"}
                  aria-label={`Fokus ke ${spot.label}`}
                  onClick={() => selectSpot(spot.id)}
                >
                  <span className="fs3d-pin-plus" aria-hidden="true">+</span>
                  <span className="fs3d-pin-flag">{spot.label}</span>
                </button>
              ))}
            </div>
          )}

          <AnimatePresence>
            {activeSpot && spotAction && (
              <motion.aside
                key={activeSpot.id}
                className="home3d-spot-bar"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.24 }}
              >
                <div className="fs3d-spot-copy">
                  <span className="fs3d-spot-code">{activeSpot.code}</span>
                  <div>
                    <h3>{activeSpot.title}</h3>
                    <p>{activeSpot.note}</p>
                  </div>
                </div>
                <div className="fs3d-spot-actions">
                  {spotAction.external ? (
                    <a
                      href={spotAction.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      onClick={() => trackEvent("whatsapp_click", { intent: spotAction.intent })}
                    >
                      {activeSpot.ctaLabel}
                    </a>
                  ) : spotAction.href.startsWith("#") ? (
                    <a
                      href={spotAction.href}
                      className="btn btn-primary"
                      onClick={() => {
                        setActiveSpotId(null);
                        trackEvent("tour_3d_action", { intent: spotAction.intent });
                      }}
                    >
                      {activeSpot.ctaLabel}
                    </a>
                  ) : (
                    <Link
                      href={spotAction.href}
                      className="btn btn-primary"
                      onClick={() => trackEvent("tour_3d_action", { intent: spotAction.intent })}
                    >
                      {activeSpot.ctaLabel}
                    </Link>
                  )}
                  <button
                    type="button"
                    className="fs3d-spot-close"
                    aria-label="Tutup panel area"
                    onClick={() => setActiveSpotId(null)}
                  >
                    ×
                  </button>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {!activeSpot && (
            <div className="home3d-dock" role="group" aria-label="Pilih sudut ruangan 3D">
              {CHAPTERS.slice(0, 4).map((chap, idx) => (
                <button
                  key={chap.id}
                  type="button"
                  className={activeIdx === idx && !freeOrbit ? "tour-dock-btn active" : "tour-dock-btn"}
                  aria-pressed={activeIdx === idx && !freeOrbit}
                  onClick={() => selectChapter(idx)}
                >
                  <span>{chap.code}</span> {chap.shortLabel}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
