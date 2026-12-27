"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { buildWhatsAppUrl, storeInfo } from "../data/store";
import { trackEvent } from "../lib/tracking";
import { Reveal } from "./MotionPrimitives";

const EASE = [0.22, 1, 0.36, 1];

const ACUITY_TRIALS = [
  { id: "ac-1", label: "Level 1 dari 4 · 6/24", size: 74, dir: "right" },
  { id: "ac-2", label: "Level 2 dari 4 · 6/12", size: 48, dir: "up" },
  { id: "ac-3", label: "Level 3 dari 4 · 6/9", size: 30, dir: "left" },
  { id: "ac-4", label: "Level 4 dari 4 · 6/6", size: 18, dir: "down" },
];

const CONTRAST_TRIALS = [
  {
    id: "ct-1",
    label: "Kontras 1 dari 3 · Jelas",
    letter: "N",
    color: "#2b313c",
    options: ["H", "K", "N", "R"],
  },
  {
    id: "ct-2",
    label: "Kontras 2 dari 3 · Sedang",
    letter: "K",
    color: "#808998",
    options: ["H", "K", "N", "R"],
  },
  {
    id: "ct-3",
    label: "Kontras 3 dari 3 · Tipis",
    letter: "R",
    color: "#c1c8d3",
    options: ["H", "K", "N", "R"],
  },
];

// Clean 7x9 bitmap glyph templates for sharp, unmistakable Ishihara plates
const DIGIT_PATTERNS = {
  "1": [
    "..11...",
    ".111...",
    "..11...",
    "..11...",
    "..11...",
    "..11...",
    "..11...",
    "..11...",
    ".1111..",
  ],
  "2": [
    ".11111.",
    "11...11",
    ".....11",
    "....11.",
    "..111..",
    ".11....",
    "11.....",
    "11...11",
    "1111111",
  ],
  "7": [
    "1111111",
    "11...11",
    "....11.",
    "...11..",
    "..11...",
    "..11...",
    ".11....",
    ".11....",
    ".11....",
  ],
  "4": [
    "....11.",
    "...111.",
    "..1111.",
    ".11.11.",
    "11..11.",
    "1111111",
    "....11.",
    "....11.",
    "....11.",
  ],
  "6": [
    "..1111.",
    ".11..11",
    "11.....",
    "11.111.",
    "111..11",
    "11...11",
    "11...11",
    ".11..11",
    "..1111.",
  ],
};

const COLOR_PLATES = [
  {
    id: "col-1",
    title: "Pelat 1 dari 3 · Kontrol",
    answer: "12",
    digits: ["1", "2"],
    options: ["12", "17", "42", "Tidak terlihat"],
    fgColors: ["#d94e2a", "#e86a3c", "#c63e1e", "#f07c49"],
    bgColors: ["#558b6e", "#6da184", "#46755b", "#83b397"],
  },
  {
    id: "col-2",
    title: "Pelat 2 dari 3 · Merah-Hijau",
    answer: "74",
    digits: ["7", "4"],
    options: ["21", "74", "71", "Tidak terlihat"],
    fgColors: ["#3f8854", "#55a069", "#2f7042", "#6ab37c"],
    bgColors: ["#d9774d", "#e59268", "#c8653c", "#eaa279"],
  },
  {
    id: "col-3",
    title: "Pelat 3 dari 3 · Persepsi Detail",
    answer: "6",
    digits: ["6"],
    options: ["6", "8", "9", "Tidak terlihat"],
    fgColors: ["#c94b6b", "#dc6281", "#b33a59", "#e57793"],
    bgColors: ["#758a61", "#8ea17a", "#60734e", "#a2b48f"],
  },
];

const DIR_ROTATION = {
  right: 0,
  down: 90,
  left: 180,
  up: 270,
};

const STEPS_META = [
  { key: "acuity", label: "1. Ketajaman" },
  { key: "contrast", label: "2. Kontras" },
  { key: "astigmatism", label: "3. Silinder" },
  { key: "color", label: "4. Warna" },
];

// Standard 5x5 Snellen Tumbling E rotated strictly via SVG <g transform> so Motion animations never override rotation
function TumblingE({ size = 64, dir = "right", color = "#111419", label }) {
  const rot = DIR_ROTATION[dir] ?? 0;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={label || "Simbol huruf E putar untuk uji ketajaman mata"}
      style={{ flexShrink: 0, display: "block" }}
    >
      <g transform={`rotate(${rot} 50 50)`} fill={color}>
        <rect x="10" y="10" width="16" height="80" rx="2" />
        <rect x="10" y="10" width="80" height="16" rx="2" />
        <rect x="10" y="42" width="76" height="16" rx="2" />
        <rect x="10" y="74" width="80" height="16" rx="2" />
      </g>
    </svg>
  );
}

function AstigmatismClockDial() {
  const spokes = Array.from({ length: 12 }, (_, idx) => idx * 15);
  return (
    <svg
      width="228"
      height="228"
      viewBox="0 0 240 240"
      role="img"
      aria-label="Roda jam garis radial 12 arah untuk skrining silinder"
    >
      <circle cx="120" cy="120" r="112" fill="#ffffff" stroke="#dfe3ea" strokeWidth="1.5" />
      {spokes.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 120 120)`}>
          <line x1="118.2" y1="30" x2="118.2" y2="96" stroke="#111419" strokeWidth="2.1" />
          <line x1="121.8" y1="30" x2="121.8" y2="96" stroke="#111419" strokeWidth="2.1" />
          <line x1="118.2" y1="144" x2="118.2" y2="210" stroke="#111419" strokeWidth="2.1" />
          <line x1="121.8" y1="144" x2="121.8" y2="210" stroke="#111419" strokeWidth="2.1" />
        </g>
      ))}
      <circle cx="120" cy="120" r="21" fill="#ffffff" />
      <circle cx="120" cy="120" r="4.5" fill="#aa0000" />
      <text x="120" y="21" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748b">
        12
      </text>
      <text x="223" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748b">
        3
      </text>
      <text x="120" y="228" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748b">
        6
      </text>
      <text x="17" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748b">
        9
      </text>
    </svg>
  );
}

function isPointInPlateDigits(x, y, digits) {
  const count = digits.length;
  const glyphW = count === 1 ? 66 : 48;
  const glyphH = count === 1 ? 94 : 78;
  const gap = 12;
  const totalW = count * glyphW + (count - 1) * gap;
  const startX = 120 - totalW / 2;
  const startY = 120 - glyphH / 2;

  for (let dIdx = 0; dIdx < count; dIdx += 1) {
    const pattern = DIGIT_PATTERNS[digits[dIdx]];
    if (!pattern) continue;
    const gx = startX + dIdx * (glyphW + gap);
    const rx = (x - gx) / glyphW;
    const ry = (y - startY) / glyphH;
    if (rx >= 0 && rx < 1 && ry >= 0 && ry < 1) {
      const col = Math.floor(rx * 7);
      const row = Math.floor(ry * 9);
      if (pattern[row]?.[col] === "1") return true;
    }
  }
  return false;
}

function buildIshiharaDots(plate) {
  const placed = [];
  let seed = plate.id.charCodeAt(plate.id.length - 1) * 9973 + 421;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const radii = [6.2, 5.2, 4.4, 3.6, 3.0];
  for (const r of radii) {
    const attempts = r > 4.5 ? 650 : 950;
    for (let a = 0; a < attempts; a += 1) {
      const angle = nextRand() * Math.PI * 2;
      const dist = Math.sqrt(nextRand()) * (102 - r);
      const x = 120 + Math.cos(angle) * dist;
      const y = 120 + Math.sin(angle) * dist;

      let overlaps = false;
      for (let i = 0; i < placed.length; i += 1) {
        const p = placed[i];
        const dx = x - p.x;
        const dy = y - p.y;
        const minDist = r + p.r + 1.1;
        if (dx * dx + dy * dy < minDist * minDist) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      const inside = isPointInPlateDigits(x, y, plate.digits);
      const palette = inside ? plate.fgColors : plate.bgColors;
      const fill = palette[Math.floor(nextRand() * palette.length)];
      placed.push({
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1)),
        r: Number(r.toFixed(1)),
        fill,
      });
    }
  }
  return placed;
}

const PRECOMPUTED_PLATES = Object.fromEntries(
  COLOR_PLATES.map((plate) => [plate.id, buildIshiharaDots(plate)])
);

// Deterministic non-overlapping circle-packed Ishihara SVG plate
function IshiharaPlate({ plate }) {
  const dots = useMemo(() => PRECOMPUTED_PLATES[plate.id] || [], [plate.id]);

  return (
    <svg
      width="228"
      height="228"
      viewBox="0 0 240 240"
      role="img"
      aria-label={`Pelat mosaik warna Ishihara ${plate.title}`}
    >
      <circle cx="120" cy="120" r="112" fill="#f7f7f4" stroke="#dfe3ea" strokeWidth="1.5" />
      {dots.map((d, idx) => (
        <circle key={idx} cx={d.x} cy={d.y} r={d.r} fill={d.fill} />
      ))}
    </svg>
  );
}

export default function VisionScreening() {
  const [phase, setPhase] = useState("intro");
  const [acuityIdx, setAcuityIdx] = useState(0);
  const [acuityScore, setAcuityScore] = useState(0);
  const [contrastIdx, setContrastIdx] = useState(0);
  const [contrastScore, setContrastScore] = useState(0);
  const [astigmatismStatus, setAstigmatismStatus] = useState("normal");
  const [colorIdx, setColorIdx] = useState(0);
  const [colorScore, setColorScore] = useState(0);

  function startTest() {
    setAcuityIdx(0);
    setAcuityScore(0);
    setContrastIdx(0);
    setContrastScore(0);
    setAstigmatismStatus("normal");
    setColorIdx(0);
    setColorScore(0);
    setPhase("acuity");
    trackEvent("vision_screening_start", { source: "homepage" });
  }

  function handleAcuityAnswer(dir) {
    const trial = ACUITY_TRIALS[acuityIdx];
    const nextScore = acuityScore + (dir === trial.dir ? 1 : 0);
    setAcuityScore(nextScore);
    if (acuityIdx + 1 < ACUITY_TRIALS.length) {
      setAcuityIdx(acuityIdx + 1);
    } else {
      setPhase("contrast");
    }
  }

  function handleContrastAnswer(choice) {
    const trial = CONTRAST_TRIALS[contrastIdx];
    const nextScore = contrastScore + (choice === trial.letter ? 1 : 0);
    setContrastScore(nextScore);
    if (contrastIdx + 1 < CONTRAST_TRIALS.length) {
      setContrastIdx(contrastIdx + 1);
    } else {
      setPhase("astigmatism");
    }
  }

  function handleAstigmatismAnswer(status) {
    setAstigmatismStatus(status);
    setPhase("color");
  }

  function handleColorAnswer(choice) {
    const plate = COLOR_PLATES[colorIdx];
    const nextScore = colorScore + (choice === plate.answer ? 1 : 0);
    setColorScore(nextScore);
    if (colorIdx + 1 < COLOR_PLATES.length) {
      setColorIdx(colorIdx + 1);
    } else {
      setPhase("result");
      trackEvent("vision_screening_complete", {
        acuity: acuityScore,
        contrast: contrastScore,
        astigmatism: astigmatismStatus,
        color: nextScore,
      });
    }
  }

  useEffect(() => {
    if (phase !== "acuity") return undefined;
    const onKeyDown = (event) => {
      const map = {
        ArrowUp: "up",
        ArrowRight: "right",
        ArrowDown: "down",
        ArrowLeft: "left",
      };
      const mapped = map[event.key];
      if (!mapped) return;
      event.preventDefault();
      handleAcuityAnswer(mapped);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const astigmatismClear = astigmatismStatus === "normal";
  const needsCheck =
    acuityScore < ACUITY_TRIALS.length ||
    contrastScore < CONTRAST_TRIALS.length ||
    !astigmatismClear ||
    colorScore < COLOR_PLATES.length;

  const lensRecommendation = !astigmatismClear
    ? "Disarankan cek ukuran silinder (astigmatisme) gratis di ruang periksa dan pilih lensa anti-pantul atau Bluecromic agar cahaya lampu malam tidak menyilaukan."
    : contrastScore < CONTRAST_TRIALS.length
    ? "Kepekaan kontras terlihat menurun. Lensa Blueray atau Bluecromic membantu mempertajam kenyamanan di depan layar dan saat berkendara sore/malam."
    : acuityScore < ACUITY_TRIALS.length
    ? "Ketajaman baca jarak sedang terlihat sedikit menurun. Lakukan cek minus/plus gratis di Optik Zulfa 2 untuk memastikan ukuran lensa yang paling pas."
    : "Hasil skrining layar Anda baik. Jika sering bekerja di depan layar HP/laptop, lensa Blueray atau Bluecromic tetap membantu menjaga mata agar tidak cepat lelah.";

  const summaryWhatsApp = buildWhatsAppUrl(
    `Halo Optik Zulfa 2, saya baru selesai Tes Mata Online di website (Ketajaman ${acuityScore}/4, Kontras ${contrastScore}/3, Silinder: ${
      astigmatismClear ? "garis sama tajam" : "sebagian garis lebih gelap/berbayang"
    }, Warna ${colorScore}/3). Saya ingin menjadwalkan periksa mata gratis di toko.`
  );

  const activeStepIndex = STEPS_META.findIndex((s) => s.key === phase);

  return (
    <section id="tes-mata" className="screening-section" aria-labelledby="screening-heading">
      <div className="container">
        <Reveal className="section-intro">
          <h2 id="screening-heading">Tes mata online sebelum ke toko.</h2>
          <p>
            Empat skrining klinis berbeda untuk mengecek ketajaman huruf E putar, kepekaan kontras
            huruf, indikasi silinder, dan pelat warna Ishihara langsung dari layar Anda.
          </p>
        </Reveal>

        <div className="screening-shell">
          {phase !== "intro" && phase !== "result" && (
            <div className="screening-progress" aria-label="Tahapan tes mata online">
              {STEPS_META.map((s, idx) => (
                <div
                  key={s.key}
                  className={
                    idx < activeStepIndex
                      ? "screening-step done"
                      : idx === activeStepIndex
                      ? "screening-step active"
                      : "screening-step"
                  }
                >
                  {s.label}
                </div>
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            {phase === "intro" && (
              <motion.div
                key="intro"
                className="screening-intro-grid"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: EASE }}
              >
                <div className="screening-intro-copy">
                  <h3>4 tes berbeda dalam 2 menit</h3>
                  <p>
                    Jaga jarak pandang sekitar 40 sampai 50 cm dari layar di ruangan terang. Jika
                    biasa memakai kacamata, tetap gunakan untuk mengecek apakah ukuran lensa Anda
                    masih nyaman.
                  </p>
                  <ul className="screening-checklist">
                    <li>
                      <strong>Ketajaman (Huruf E Putar):</strong> tebak arah 3 kaki huruf E yang
                      semakin mengecil.
                    </li>
                    <li>
                      <strong>Kepekaan Kontras:</strong> baca huruf yang warnanya perlahan memudar.
                    </li>
                    <li>
                      <strong>Skrining Silinder:</strong> cek keseragaman ketajaman 12 arah garis
                      roda jam.
                    </li>
                    <li>
                      <strong>Penglihatan Warna:</strong> temukan angka di balik 3 pelat mosaik
                      Ishihara.
                    </li>
                  </ul>
                  <div className="screening-intro-actions">
                    <motion.button
                      type="button"
                      className="btn btn-primary"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={startTest}
                    >
                      Mulai Tes Mata Online
                    </motion.button>
                    <a
                      href={buildWhatsAppUrl(
                        "Halo Optik Zulfa 2, saya ingin langsung menjadwalkan periksa mata gratis di toko."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      onClick={() => trackEvent("whatsapp_click", { intent: "screening_direct_book" })}
                    >
                      Langsung Periksa di Toko
                    </a>
                  </div>
                </div>

                <div className="screening-preview-stage" aria-hidden="true">
                  <div className="screening-preview-card">
                    <TumblingE size={68} dir="right" color="#111419" />
                    <span>Huruf E Putar</span>
                  </div>
                  <div className="screening-preview-card">
                    <AstigmatismClockDial />
                    <span>Roda Silinder</span>
                  </div>
                </div>
              </motion.div>
            )}

            {phase === "acuity" && (
              <motion.div
                key={`acuity-${acuityIdx}`}
                className="screening-stage"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.24, ease: EASE }}
              >
                <div className="screening-stage-head">
                  <span className="screening-pill">{ACUITY_TRIALS[acuityIdx].label}</span>
                  <h3>Ke arah mana 3 kaki huruf E ini menghadap?</h3>
                  <p>
                    Posisikan layar sekitar 40 sampai 50 cm, lalu pilih arah yang sama persis dengan
                    huruf E di kotak.
                  </p>
                </div>

                <div className="screening-canvas">
                  <TumblingE
                    size={ACUITY_TRIALS[acuityIdx].size}
                    dir={ACUITY_TRIALS[acuityIdx].dir}
                    label={`Huruf E putar ${ACUITY_TRIALS[acuityIdx].label}`}
                  />
                </div>

                <div className="screening-dpad" role="group" aria-label="Pilih arah kaki huruf E">
                  <button
                    type="button"
                    className="screening-choice-btn dpad-up"
                    onClick={() => handleAcuityAnswer("up")}
                  >
                    <TumblingE size={18} dir="up" color="#aa0000" />
                    <span>Atas</span>
                  </button>
                  <button
                    type="button"
                    className="screening-choice-btn dpad-left"
                    onClick={() => handleAcuityAnswer("left")}
                  >
                    <TumblingE size={18} dir="left" color="#aa0000" />
                    <span>Kiri</span>
                  </button>
                  <button
                    type="button"
                    className="screening-choice-btn dpad-right"
                    onClick={() => handleAcuityAnswer("right")}
                  >
                    <TumblingE size={18} dir="right" color="#aa0000" />
                    <span>Kanan</span>
                  </button>
                  <button
                    type="button"
                    className="screening-choice-btn dpad-down"
                    onClick={() => handleAcuityAnswer("down")}
                  >
                    <TumblingE size={18} dir="down" color="#aa0000" />
                    <span>Bawah</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="screening-skip-link"
                  onClick={() => handleAcuityAnswer("unclear")}
                >
                  Terlalu kecil atau buram untuk saya lihat
                </button>
              </motion.div>
            )}

            {phase === "contrast" && (
              <motion.div
                key={`contrast-${contrastIdx}`}
                className="screening-stage"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.24, ease: EASE }}
              >
                <div className="screening-stage-head">
                  <span className="screening-pill">{CONTRAST_TRIALS[contrastIdx].label}</span>
                  <h3>Huruf apa yang terlihat di dalam kotak putih?</h3>
                  <p>
                    Tes kontras ini menguji kejelasan penglihatan saat cahaya redup atau malam hari.
                  </p>
                </div>

                <div className="screening-canvas">
                  <span
                    className="screening-contrast-letter"
                    style={{ color: CONTRAST_TRIALS[contrastIdx].color }}
                    aria-label="Huruf uji kepekaan kontras"
                  >
                    {CONTRAST_TRIALS[contrastIdx].letter}
                  </span>
                </div>

                <div className="screening-dir-grid" role="group" aria-label="Pilih huruf yang terlihat">
                  {CONTRAST_TRIALS[contrastIdx].options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className="screening-choice-btn screening-letter-btn"
                      onClick={() => handleContrastAnswer(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="screening-skip-link"
                  onClick={() => handleContrastAnswer("unclear")}
                >
                  Huruf terlalu samar untuk terbaca
                </button>
              </motion.div>
            )}

            {phase === "astigmatism" && (
              <motion.div
                key="astigmatism"
                className="screening-stage"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.24, ease: EASE }}
              >
                <div className="screening-stage-head">
                  <span className="screening-pill">Skrining Silinder · 12 Arah</span>
                  <h3>Apakah semua garis tampak sama hitam dan tajam?</h3>
                  <p>
                    Tatap titik merah di tengah tanpa memiringkan kepala, lalu bandingkan kepekatan
                    garis dari arah jam 12 sampai jam 11.
                  </p>
                </div>

                <div className="screening-canvas">
                  <AstigmatismClockDial />
                </div>

                <div className="screening-astig-grid" role="group" aria-label="Pilih kondisi garis silinder">
                  <button
                    type="button"
                    className="screening-choice-btn"
                    onClick={() => handleAstigmatismAnswer("normal")}
                  >
                    Semua garis sama hitam &amp; tajam
                  </button>
                  <button
                    type="button"
                    className="screening-choice-btn"
                    onClick={() => handleAstigmatismAnswer("darker")}
                  >
                    Sebagian garis tampak lebih gelap / tebal
                  </button>
                  <button
                    type="button"
                    className="screening-choice-btn"
                    onClick={() => handleAstigmatismAnswer("blur")}
                  >
                    Beberapa garis tampak berbayang / kabur
                  </button>
                </div>
              </motion.div>
            )}

            {phase === "color" && (
              <motion.div
                key={`color-${colorIdx}`}
                className="screening-stage"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.24, ease: EASE }}
              >
                <div className="screening-stage-head">
                  <span className="screening-pill">{COLOR_PLATES[colorIdx].title}</span>
                  <h3>Angka berapa yang terlihat di lingkaran warna ini?</h3>
                  <p>Lihat secara santai selama 2 detik lalu pilih angka yang paling jelas terbaca.</p>
                </div>

                <div className="screening-canvas">
                  <IshiharaPlate plate={COLOR_PLATES[colorIdx]} />
                </div>

                <div className="screening-dir-grid" role="group" aria-label="Pilih angka yang terlihat">
                  {COLOR_PLATES[colorIdx].options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className="screening-choice-btn"
                      onClick={() => handleColorAnswer(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {phase === "result" && (
              <motion.div
                key="result"
                className="screening-result"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: EASE }}
              >
                <div className="screening-result-head">
                  <h3>
                    {needsCheck
                      ? "Ada bagian yang sebaiknya dicek langsung di toko."
                      : "Hasil skrining awal Anda sangat baik."}
                  </h3>
                  <p>{lensRecommendation}</p>
                </div>

                <div className="screening-score-grid">
                  <div className="screening-score-card">
                    <span>Ketajaman (Huruf E)</span>
                    <strong>
                      {acuityScore} / {ACUITY_TRIALS.length}
                    </strong>
                    <small>{acuityScore === ACUITY_TRIALS.length ? "Tajam di layar" : "Disarankan cek refraksi"}</small>
                  </div>
                  <div className="screening-score-card">
                    <span>Kepekaan Kontras</span>
                    <strong>
                      {contrastScore} / {CONTRAST_TRIALS.length}
                    </strong>
                    <small>{contrastScore === CONTRAST_TRIALS.length ? "Kontras baik" : "Cocok cek lensa anti-silau"}</small>
                  </div>
                  <div className="screening-score-card">
                    <span>Skrining Silinder</span>
                    <strong>{astigmatismClear ? "Garis rata" : "Perlu cek"}</strong>
                    <small>
                      {astigmatismClear ? "Tidak tampak distorsi garis" : "Ada indikasi silinder"}
                    </small>
                  </div>
                  <div className="screening-score-card">
                    <span>Penglihatan Warna</span>
                    <strong>
                      {colorScore} / {COLOR_PLATES.length}
                    </strong>
                    <small>{colorScore === COLOR_PLATES.length ? "Terbaca jelas" : "Disarankan cek langsung"}</small>
                  </div>
                </div>

                <div className="screening-softsell-box">
                  <div>
                    <strong>Periksa mata di Optik Zulfa 2 gratis setiap hari (09.00 - 21.00 WIB).</strong>
                    <p>
                      Bawa hasil skrining ini ke toko di {storeInfo.address} untuk cek minus, plus,
                      dan silinder lengkap sekaligus coba langsung bingkai dan lensa Blueray,
                      Photocromic, atau Bluecromic.
                    </p>
                  </div>
                  <div className="screening-result-actions">
                    <a
                      href={summaryWhatsApp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      onClick={() => trackEvent("whatsapp_click", { intent: "screening_result_cta" })}
                    >
                      Jadwalkan Periksa Gratis
                    </a>
                    <a
                      href={storeInfo.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      onClick={() => trackEvent("maps_click", { intent: "screening_result_maps" })}
                    >
                      Petunjuk Arah
                    </a>
                    <button type="button" className="btn btn-secondary" onClick={startTest}>
                      Ulangi Tes
                    </button>
                  </div>
                </div>

                <p className="screening-disclaimer">
                  Catatan: Tes mata online ini berfungsi sebagai skrining awal dan bukan pengganti
                  pemeriksaan refraksi resmi oleh tenaga optik maupun dokter mata.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
