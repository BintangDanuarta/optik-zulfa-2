# DESIGN.md: Optik Zulfa 2

> Reading this as: flagship optical atelier and interactive scroll-choreographed 3D boutique website for Optik Zulfa 2 in Serang Baru, Bekasi, combining full-bleed editorial photography, scroll-driven Three.js spatial storytelling, spring UI motion, and an asymmetric Bento showcase in clinical white, obsidian studio dark, and official Optik Zulfa 2 crimson (`#AA0000`), dial ENERGY 3 / RHYTHM 3 / MOTION 3.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

## 1. Visual Direction & Mobbin References
- **Editorial Full-Bleed Hero & Minimal Floating Chrome**: Inspired structurally by Norma and FARFETCH on Mobbin (clean floating top navigation, uncrowded large-scale photography, confident headline standing alone without eyebrow kickers).
- **Asymmetric Bento Highlights**: Requested explicitly by the owner to elevate the 4 core value pillars (package range Rp150.000 to Rp500.000, free eye check, corporate insurance reimbursement, daily 09.00 - 21.00 hours) with real scale contrast rather than equal cards.
- **Dark Studio 3D Stage**: Inspired structurally by Shopify Supply and Square hardware showcases on Mobbin (full-width dark obsidian viewport so glass, chrome, mirrors, and lens tints read with physical depth).
- **Gallery-First Catalog**: Inspired structurally by FREITAG and Square (edge-to-edge photography, restrained labels, clear prices).

## 2. Color Palette (2 Core Neutrals + 1 Brand Accent)
All text/background pairs exceed WCAG AA (4.5:1 normal, 3:1 large and non-text borders):
- **Primary Canvas**: `#FFFFFF`
- **Soft Studio Surface**: `#F5F6F8`
- **Obsidian 3D Stage & Dark Bento**: `#0D1015` (surface `#161B23`, borders `rgba(255,255,255,0.12)`)
- **Primary Ink**: `#111419` (`18.5:1` on `#FFFFFF`)
- **Secondary Ink**: `#4B5563` (`7.5:1` on `#FFFFFF`)
- **Brand Crimson (sampled from official Optik Zulfa 2 logo)**:
  - Primary Accent: `#AA0000` (`7.75:1` with `#FFFFFF`)
  - Accent Hover: `#8B0000` (`10.0:1` with `#FFFFFF`)
  - Soft Accent Surface: `#FAF0F0` with `#8B0000` ink (`8.9:1`)

## 3. Typography & Copy Discipline
- **Single Font Family**: `Plus Jakarta Sans` (400, 500, 600, 700) across all headings, UI, and body copy with zero italic serif accents.
- **Zero Eyebrow Slop**: Headlines stand on their own without repetitive uppercase kicker lines above every title.
- **Natural CTAs**: Vary action labels organically (`Booking Periksa`, `Konsultasi`, `Tanya Paket`, `Cek Stok`, `Petunjuk Arah`) without repeating "via WhatsApp" on every button.
- **Focused Scope**: No mention of BPJS, no industrial estate keyword lists, and no filler geographic area lists.

## 4. Three.js Studio Craft & Motion Choreography (MOTION 3)
- **Data-Driven Spatial Sync (`data/store-space.json`)**: Room dimensions, showcase positions, shelf counts, frame counts, and camera `eye`/`aim`/`fov` keyframes share a single JSON source of truth so 3D geometry and UI cards never diverge.
- **Scroll-Driven 3D Scene Tour**: Sticky pinned WebGL stage mapped to native document scroll across 5 authored chapters along a centripetal `CatmullRomCurve3` blended with Hermite easing (`arcWeight = sin(lt * PI) * 0.65`), continuous lighting/atmosphere morphing (`applyMoodBlend`), subtle pointer hover micro-orbit, vertical chapter rail, instant `Lewati Tur` skip, and seamless `Putar Bebas` OrbitControls handoff clamped to interior bounds.
- **Choreographed UI Motion (`motion`)**: Top hairline scroll progress bar, hero scroll parallax + masked editorial headline reveal, staggered viewport reveals, pointer spotlight + spring lift on Bento cards, `layoutId` spring indicators on simulator and catalog tabs, animated FAQ disclosure, and full `prefers-reduced-motion` support.
- **Studio Eyewear & Lens Atelier**: High-detail procedural 3D eyeglasses (`CatmullRomCurve3` temples, beveled rims, physical glass `transmission` + `ior` + `iridescence`) with smooth damped lens transitions for Clear, Blueray, Photocromic, and Bluecromic comparison.
