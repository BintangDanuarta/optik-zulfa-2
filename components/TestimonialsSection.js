"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { customerTestimonials, customerVideos, storeInfo } from "../data/store";
import { trackEvent } from "../lib/tracking";
import { Reveal } from "./MotionPrimitives";

const FILTERS = [
  { id: "semua", label: "Semua" },
  { id: "bluecromic", label: "Bluecromic" },
  { id: "klaim", label: "Klaim & Kerja" },
  { id: "frame", label: "Frame Harian" },
  { id: "video", label: "Video" },
];

const EASE = [0.22, 1, 0.36, 1];

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 120 : -120,
    opacity: 0,
    scale: 0.96,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? -120 : 120,
    opacity: 0,
    scale: 0.96,
  }),
};

export default function TestimonialsSection({ items = null }) {
  const testimonialsList = Array.isArray(items) && items.length > 0 ? items : customerTestimonials;
  const [filter, setFilter] = useState("semua");
  const [showAllDesktop, setShowAllDesktop] = useState(false);
  const [slideState, setSlideState] = useState({ index: 0, direction: 1 });
  const [zoomPhoto, setZoomPhoto] = useState(null);

  useEffect(() => {
    if (!zoomPhoto) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setZoomPhoto(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomPhoto]);

  const filteredList =
    filter === "semua"
      ? testimonialsList
      : filter === "video"
      ? []
      : testimonialsList.filter((item) => item.category === filter);

  const desktopVisible =
    showAllDesktop || filter !== "semua" ? filteredList : filteredList.slice(0, 6);

  const totalSlides = filteredList.length;
  const safeSlideIdx = totalSlides > 0 ? ((slideState.index % totalSlides) + totalSlides) % totalSlides : 0;
  const activeSlide = filteredList[safeSlideIdx] || null;
  const showVideos = filter === "semua" || filter === "video";

  function handleFilterChange(nextFilter) {
    setFilter(nextFilter);
    setSlideState({ index: 0, direction: 1 });
    trackEvent("testimonial_filter", { filter: nextFilter });
  }

  function stepSlide(delta) {
    if (totalSlides <= 1) return;
    setSlideState((prev) => ({
      index: (prev.index + delta + totalSlides) % totalSlides,
      direction: delta >= 0 ? 1 : -1,
    }));
  }

  return (
    <section id="testimoni" className="testimonials-section" aria-labelledby="testimoni-heading">
      <div className="container">
        <Reveal className="testimonials-head">
          <div style={{ display: "grid", gap: 10, maxWidth: 640 }}>
            <h2 id="testimoni-heading">Apa kata pelanggan kami.</h2>
            <p>
              Testimoni langsung pelanggan yang sudah periksa mata gratis, mencoba bingkai, hingga
              memakai lensa harian, Bluecromic, dan klaim perusahaan di Optik Zulfa 2.
            </p>
          </div>

          <div className="choice-grid" role="group" aria-label="Filter testimoni pelanggan">
            {FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="choice-btn motion-pill-host"
                  aria-pressed={active}
                  onClick={() => handleFilterChange(item.id)}
                >
                  {active && (
                    <motion.span
                      layoutId="testi-filter-pill"
                      className="motion-pill-bg"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="motion-pill-text">{item.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Mobile Interactive Animated Swipe Carousel (< 768px) */}
        {activeSlide && (
          <div className="testimonials-mobile-slider" aria-roledescription="carousel" aria-label="Slide testimoni pelanggan">
            <div className="testi-slide-viewport">
              <AnimatePresence initial={false} custom={slideState.direction} mode="popLayout">
                <motion.article
                  key={`${filter}-${activeSlide.id}`}
                  custom={slideState.direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -45) stepSlide(1);
                    else if (info.offset.x > 45) stepSlide(-1);
                  }}
                  className="testimonial-card testi-slide-card"
                >
                  <button
                    type="button"
                    className="testimonial-photo-btn"
                    aria-label={`Perbesar foto ${activeSlide.customer}`}
                    onClick={() =>
                      setZoomPhoto({
                        image: activeSlide.image,
                        alt: activeSlide.alt,
                        quote: activeSlide.quote,
                        label: `${activeSlide.customer} · ${activeSlide.detail}`,
                      })
                    }
                  >
                    <Image
                      src={activeSlide.image}
                      alt={activeSlide.alt}
                      fill
                      sizes="92vw"
                    />
                    <span className="testimonial-tag">{activeSlide.tag}</span>
                  </button>
                  <div className="testimonial-body">
                    <blockquote>&ldquo;{activeSlide.quote}&rdquo;</blockquote>
                    <div className="testimonial-meta">
                      <strong>{activeSlide.customer}</strong>
                      <span>{activeSlide.detail}</span>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>

            {totalSlides > 1 && (
              <div className="testi-slide-controls">
                <button
                  type="button"
                  className="testi-slide-btn"
                  aria-label="Testimoni sebelumnya"
                  onClick={() => stepSlide(-1)}
                >
                  ‹
                </button>

                <div className="testi-slide-status">
                  <span className="testi-slide-counter">
                    {safeSlideIdx + 1} / {totalSlides}
                  </span>
                  <div className="testi-slide-bar" aria-hidden="true">
                    <motion.span
                      animate={{ width: `${((safeSlideIdx + 1) / totalSlides) * 100}%` }}
                      transition={{ type: "spring", stiffness: 280, damping: 28 }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="testi-slide-btn"
                  aria-label="Testimoni berikutnya"
                  onClick={() => stepSlide(1)}
                >
                  ›
                </button>
              </div>
            )}
          </div>
        )}

        {/* Desktop & Tablet Editorial Grid (>= 768px) */}
        {desktopVisible.length > 0 && (
          <div className="testimonials-desktop-wrap">
            <div className="testimonials-grid">
              <AnimatePresence mode="popLayout">
                {desktopVisible.map((item, idx) => (
                  <motion.article
                    key={item.id}
                    layout
                    className="testimonial-card"
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    viewport={{ once: true, amount: 0.14 }}
                    whileHover={{ y: -5 }}
                    transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.2), ease: EASE }}
                  >
                    <button
                      type="button"
                      className="testimonial-photo-btn"
                      aria-label={`Perbesar foto ${item.customer}`}
                      onClick={() =>
                        setZoomPhoto({
                          image: item.image,
                          alt: item.alt,
                          quote: item.quote,
                          label: `${item.customer} · ${item.detail}`,
                        })
                      }
                    >
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="(max-width: 959px) 46vw, 31vw"
                      />
                      <span className="testimonial-tag">{item.tag}</span>
                    </button>
                    <div className="testimonial-body">
                      <blockquote>&ldquo;{item.quote}&rdquo;</blockquote>
                      <div className="testimonial-meta">
                        <strong>{item.customer}</strong>
                        <span>{item.detail}</span>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>

            {filter === "semua" && filteredList.length > 6 && (
              <div className="testimonials-more-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAllDesktop((prev) => !prev)}
                >
                  {showAllDesktop
                    ? "Tampilkan Lebih Ringkas"
                    : `Lihat Semua Testimoni (${filteredList.length})`}
                </button>
              </div>
            )}
          </div>
        )}

        {showVideos && (
          <div className="testimonial-videos-grid">
            {customerVideos.map((vid, idx) => (
              <motion.article
                key={vid.id}
                className="testimonial-video-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: EASE }}
              >
                <div className="testimonial-video-frame">
                  <video
                    controls
                    playsInline
                    preload="none"
                    poster={vid.poster}
                    aria-label={vid.title}
                  >
                    <source src={vid.src} type="video/mp4" />
                  </video>
                </div>
                <div className="testimonial-video-copy">
                  <h3>{vid.title}</h3>
                  <p>{vid.caption}</p>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        <Reveal className="testimonials-review-cta">
          <div className="testimonials-review-copy">
            <strong>Sudah pernah berkunjung ke Optik Zulfa 2?</strong>
            <span>Bagikan pengalamanmu di Google Maps untuk membantu pelanggan lainnya.</span>
          </div>
          <a
            href={storeInfo.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            onClick={() => trackEvent("maps_review_click", { location: "testimonials" })}
          >
            Tulis Ulasanmu Juga
          </a>
        </Reveal>
      </div>

      {/* Smooth animated Motion pop-up lightbox */}
      <AnimatePresence>
        {zoomPhoto && (
          <motion.div
            className="motion-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau foto testimoni Optik Zulfa 2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setZoomPhoto(null);
            }}
          >
            <motion.div
              className="photo-lightbox-panel"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 14 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
            >
              <button
                type="button"
                className="dialog-close"
                aria-label="Tutup pratinjau foto"
                autoFocus
                onClick={() => setZoomPhoto(null)}
              >
                ×
              </button>
              <div className="photo-lightbox-media">
                <Image src={zoomPhoto.image} alt={zoomPhoto.alt} fill sizes="(max-width: 639px) 92vw, 540px" />
              </div>
              <div className="photo-lightbox-copy">
                {zoomPhoto.quote && <blockquote>&ldquo;{zoomPhoto.quote}&rdquo;</blockquote>}
                <p>{zoomPhoto.label}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
