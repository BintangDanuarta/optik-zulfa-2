"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import spaceData from "../data/store-space.json";
import { quickWhatsApp } from "../data/store";
import { trackEvent } from "../lib/tracking";

const OptikBoutiqueEngine = dynamic(() => import("./OptikBoutiqueEngine"), {
  ssr: false,
  loading: () => (
    <div className="fs3d-loading" role="status">
      <p>Menyiapkan ruang 3D Optik Zulfa 2...</p>
    </div>
  ),
});

const CHAPTERS = spaceData.chapters;
const SPOTS = spaceData.spots;

function getSpotDestination(ctaType) {
  if (ctaType === "visionTest") {
    return { href: "/#tes-mata", external: false, intent: "tour_to_vision_test" };
  }
  if (ctaType === "catalog") {
    return { href: "/#koleksi", external: false, intent: "tour_to_catalog" };
  }
  if (ctaType === "promoPage") {
    return { href: "/promo-150rb", external: false, intent: "tour_to_promo" };
  }
  return { href: quickWhatsApp.periksaGratis, external: true, intent: "tour_to_book_exam" };
}

export default function FullScreen3DTour() {
  const scrollProgressRef = useRef(0);
  const introControlRef = useRef(null);
  const introActiveRef = useRef(true);
  const spotScrollYRef = useRef(null);
  const pinRefs = useRef({});
  const sectionRefs = useRef([]);
  const dialogRef = useRef(null);

  const [introState, setIntroState] = useState({ active: true, progress: 0, stage: "Membaca denah" });
  const [activeChapter, setActiveChapter] = useState(0);
  const [activeSpotId, setActiveSpotId] = useState(null);
  const [freeOrbit, setFreeOrbit] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);

  const handleIntroState = useCallback((next) => {
    introActiveRef.current = next.active;
    setIntroState(next);
  }, []);

  const handleSelectSpot = useCallback((spotId) => {
    setFreeOrbit(false);
    setActiveSpotId(spotId);
    spotScrollYRef.current = typeof window !== "undefined" ? window.scrollY : 0;
    trackEvent("tour_3d_spot", { spot: spotId });
  }, []);

  const scrollToChapter = useCallback((idx) => {
    setFreeOrbit(false);
    setActiveSpotId(null);
    spotScrollYRef.current = null;
    introControlRef.current?.skip();
    const sec = sectionRefs.current[idx];
    if (sec) {
      sec.scrollIntoView({ behavior: "auto", block: "start" });
    }
    trackEvent("tour_3d_chapter", { zone: CHAPTERS[idx]?.id });
  }, []);

  useEffect(() => {
    let rafId = 0;

    const readProgress = () => {
      rafId = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const sy = window.scrollY;
      const p = Math.max(0, Math.min(1, sy / maxScroll));


      if (sy > 24) {
        setHasScrolled(true);
        if (introActiveRef.current) introControlRef.current?.skip();
      }
      if (spotScrollYRef.current !== null && Math.abs(sy - spotScrollYRef.current) > 28) {
        spotScrollYRef.current = null;
        setActiveSpotId(null);
      }
      const idx = Math.min(CHAPTERS.length - 1, Math.round(p * (CHAPTERS.length - 1)));
      scrollProgressRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? idx / (CHAPTERS.length - 1)
        : p;
      setActiveChapter((prev) => (prev === idx ? prev : idx));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(readProgress);
    };

    const onWheel = (e) => {
      if (Math.abs(e.deltaY) > 12) {
        if (introActiveRef.current) introControlRef.current?.skip();
        spotScrollYRef.current = null;
        setActiveSpotId((prev) => (prev ? null : prev));
      }
    };

    readProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", onWheel);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveSpotId(null);
        if (dialogRef.current?.open) dialogRef.current.close();
      } else if (e.key.toLowerCase() === "o" && !dialogRef.current?.open) {
        setActiveSpotId(null);
        setFreeOrbit((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentChapter = CHAPTERS[activeChapter] || CHAPTERS[0];
  const activeSpot = SPOTS.find((s) => s.id === activeSpotId) || null;
  const spotAction = activeSpot ? getSpotDestination(activeSpot.ctaType) : null;

  return (
    <div className="fs3d-root">
      <div className="fs3d-canvas-layer">
        <OptikBoutiqueEngine
          scrollProgressRef={scrollProgressRef}
          activeSpotId={activeSpotId}
          freeOrbit={freeOrbit}
          playIntro
          introControlRef={introControlRef}
          onIntroState={handleIntroState}
          onSelectSpot={handleSelectSpot}
          pinRefs={pinRefs}
        />

        {!introState.active && !freeOrbit && (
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
                onClick={() => handleSelectSpot(spot.id)}
              >
                <span className="fs3d-pin-plus" aria-hidden="true">+</span>
                <span className="fs3d-pin-flag">{spot.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <main className="fs3d-scroll-sections" aria-label="Tur ruang 3D Optik Zulfa 2">
        <h1 className="sr-only">Tur 3D Optik Zulfa 2 di Serang Baru, Bekasi</h1>
        {CHAPTERS.map((chap, idx) => (
          <section
            key={chap.id}
            ref={(el) => {
              sectionRefs.current[idx] = el;
            }}
            className="fs3d-section-stop"
            aria-label={chap.title}
          />
        ))}
      </main>

      <div className="fs3d-hud">
        <header className="fs3d-topbar">
          <div className="fs3d-brand-group">
            <button
              type="button"
              className="fs3d-brand-btn"
              title="Putar ulang animasi denah"
              onClick={() => {
                setActiveSpotId(null);
                setFreeOrbit(false);
                window.scrollTo({ top: 0, behavior: "instant" });
                introControlRef.current?.replay();
              }}
            >
              <Image
                src="/images/logo-optik-zulfa-2.png"
                alt="Optik Zulfa 2"
                width={118}
                height={33}
                className="brand-logo"
              />
            </button>
          </div>

          <div className="fs3d-top-actions">
            <button
              type="button"
              className={freeOrbit ? "fs3d-hud-pill active" : "fs3d-hud-pill"}
              aria-pressed={freeOrbit}
              onClick={() => {
                introControlRef.current?.skip();
                setActiveSpotId(null);
                setFreeOrbit((prev) => !prev);
              }}
            >
              {freeOrbit ? "Kembali ke Tur" : "Putar Bebas"}
            </button>
            <button
              type="button"
              className="fs3d-hud-pill"
              onClick={() => {
                introControlRef.current?.skip();
                dialogRef.current?.showModal();
              }}
            >
              Lihat Area
            </button>
            <Link href="/" className="fs3d-hud-pill">
              Beranda
            </Link>
          </div>
        </header>

        <AnimatePresence>
          {introState.active && (
            <motion.div
              className="fs3d-starter"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25 }}
            >
              <div className="fs3d-starter-bar">
                <span style={{ width: `${Math.round(introState.progress * 100)}%` }} />
              </div>
              <span className="fs3d-starter-label">{introState.stage}</span>
              <button
                type="button"
                className="fs3d-skip-btn"
                onClick={() => introControlRef.current?.skip()}
              >
                Lewati
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {!introState.active && !activeSpot && (
          <div className="fs3d-ruler" aria-live="polite">
            <span className="fs3d-ruler-num">{currentChapter.code}</span>
            <span className="fs3d-ruler-line" aria-hidden="true" />
            <div className="fs3d-ruler-text">
              <strong>{freeOrbit ? "Mode Putar Bebas" : currentChapter.shortLabel}</strong>
              {!hasScrolled && !freeOrbit && (
                <span>Scroll ke bawah atau klik tanda +</span>
              )}
            </div>
          </div>
        )}

        {!introState.active && !activeSpot && (
          <nav className="fs3d-dot-rail" aria-label="Babak tur ruang 3D">
            {CHAPTERS.map((chap, idx) => (
              <button
                key={chap.id}
                type="button"
                className={activeChapter === idx && !freeOrbit ? "fs3d-dot active" : "fs3d-dot"}
                aria-label={`${chap.code} ${chap.shortLabel}`}
                aria-current={activeChapter === idx && !freeOrbit ? "step" : undefined}
                onClick={() => scrollToChapter(idx)}
              />
            ))}
          </nav>
        )}

        {/* Sleek, non-repetitive contextual action bar per area (no repetitive photo modal!) */}
        <AnimatePresence>
          {activeSpot && spotAction && (
            <motion.aside
              key={activeSpot.id}
              className="fs3d-spot-bar"
              role="status"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="fs3d-spot-copy">
                <span className="fs3d-spot-code">{activeSpot.code}</span>
                <div>
                  <h2>{activeSpot.title}</h2>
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
                  aria-label="Kembali ke tur"
                  onClick={() => setActiveSpotId(null)}
                >
                  ×
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      <dialog
        ref={dialogRef}
        className="fs3d-dialog"
        aria-label="Pilih area Optik Zulfa 2"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="fs3d-dialog-head">
          <h2>Pilih area toko</h2>
          <button
            type="button"
            className="dialog-close"
            style={{ position: "static" }}
            aria-label="Tutup daftar area"
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
        </div>

        <div className="fs3d-dialog-list">
          {SPOTS.map((spot) => (
            <button
              key={spot.id}
              type="button"
              className="fs3d-dialog-row"
              onClick={() => {
                dialogRef.current?.close();
                handleSelectSpot(spot.id);
              }}
            >
              <div>
                <strong>
                  {spot.code} · {spot.title}
                </strong>
                <span>{spot.ctaLabel}</span>
              </div>
              <span className="fs3d-dialog-go">Fokus</span>
            </button>
          ))}
        </div>

        <div className="fs3d-dialog-foot">
          <Link href="/#tes-mata" className="text-link">
            Tes Mata Online
          </Link>
          <Link href="/#koleksi" className="btn btn-dark">
            Katalog Kacamata
          </Link>
        </div>
      </dialog>
    </div>
  );
}
