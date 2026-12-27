"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import spaceData from "../data/store-space.json";

const INTRO_DURATION = 3.6;

// Rich, crisp architectural lighting progression (balanced contrast, zero washout!)
const MOODS = [
  { bg: "#e6dfd4", fog: "#e6dfd4", sun: "#ffe6be", sunInt: 1.85, sunPos: [2.8, 5.2, -5.0], hemiInt: 0.52, spotInt: 0.95, examInt: 0.65, neonInt: 1.25, bloom: 0.14 },
  { bg: "#dfd5c6", fog: "#dfd5c6", sun: "#ffdba6", sunInt: 1.7, sunPos: [2.2, 4.6, -4.4], hemiInt: 0.48, spotInt: 1.35, examInt: 0.75, neonInt: 1.35, bloom: 0.16 },
  { bg: "#d9cebd", fog: "#d9cebd", sun: "#ffd199", sunInt: 1.55, sunPos: [1.5, 4.3, -3.9], hemiInt: 0.46, spotInt: 1.6, examInt: 0.85, neonInt: 1.4, bloom: 0.17 },
  { bg: "#d4dce8", fog: "#d4dce8", sun: "#e2eeff", sunInt: 1.35, sunPos: [1.0, 4.9, -3.4], hemiInt: 0.5, spotInt: 1.05, examInt: 1.45, neonInt: 1.25, bloom: 0.13 },
  { bg: "#e2d9cb", fog: "#e2d9cb", sun: "#ffe0b2", sunInt: 1.8, sunPos: [3.4, 5.8, -4.6], hemiInt: 0.54, spotInt: 1.25, examInt: 0.95, neonInt: 1.35, bloom: 0.14 },
];

function makeOrigamiPivot(parent, px, py, pz) {
  const pivot = new THREE.Group();
  pivot.position.set(px, py, pz);
  const content = new THREE.Group();
  content.position.set(-px, -py, -pz);
  pivot.add(content);
  parent.add(pivot);
  return { pivot, content };
}

function easeFold(u) {
  const c = THREE.MathUtils.clamp(u, 0, 1);
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  const base = 1 - Math.pow(1 - c, 3.2);
  const snap = Math.sin(c * Math.PI * 1.15) * Math.pow(1 - c, 2.2) * 0.04;
  return THREE.MathUtils.clamp(base + snap, 0, 1.012);
}

function setFoldHinge(grp, u, axis, startAng) {
  const p = grp.pivot;
  if (u <= 0.002) {
    p.visible = false;
    p.rotation.set(0, 0, 0);
    return;
  }
  p.visible = true;
  p.rotation.set(0, 0, 0);
  const f = easeFold(u);
  if (axis === "x") p.rotation.x = THREE.MathUtils.lerp(startAng, 0, f);
  else p.rotation.z = THREE.MathUtils.lerp(startAng, 0, f);
}

function smoothstep(t) {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

// 1:1 Drafted Archival Floorplan matching user's exact denah orientation
function createArchivalPlanTexture() {
  const w = 1200;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const planeW = 9.2;
  const planeD = 7.8;
  const planeCx = -0.35;
  const toPxX = (wx) => ((wx - planeCx) / planeW + 0.5) * w;
  const toPxY = (wz) => (wz / planeD + 0.5) * h;
  const toW = (mw) => (mw / planeW) * w;
  const toH = (md) => (md / planeD) * h;

  ctx.fillStyle = "#f2eadc";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(166, 152, 134, 0.28)";
  ctx.lineWidth = 1;
  for (let gx = 40; gx <= w - 40; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 40);
    ctx.lineTo(gx, h - 40);
    ctx.stroke();
  }
  for (let gy = 40; gy <= h - 40; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(40, gy);
    ctx.lineTo(w - 40, gy);
    ctx.stroke();
  }

  // Exact hatched "Area Pribadi" strip on the left (-X < -2.38)
  const privLeft = toPxX(-4.35);
  const privRight = toPxX(-2.45);
  const privTop = toPxY(-2.9);
  const privBot = toPxY(2.9);
  ctx.save();
  ctx.beginPath();
  ctx.rect(privLeft, privTop, privRight - privLeft, privBot - privTop);
  ctx.clip();
  ctx.fillStyle = "#9c9a96";
  ctx.fillRect(privLeft, privTop, privRight - privLeft, privBot - privTop);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 16;
  for (let d = -800; d < 1400; d += 54) {
    ctx.beginPath();
    ctx.moveTo(privLeft + d, privTop);
    ctx.lineTo(privLeft + d - 420, privBot);
    ctx.stroke();
  }
  ctx.restore();

  const badgeW = privRight - privLeft - 36;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(privLeft + 18, toPxY(0.55) - 24, badgeW, 48);
  ctx.fillStyle = "#111419";
  ctx.font = "700 22px -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Area Pribadi", (privLeft + privRight) / 2, toPxY(0.55) + 8);

  const { width: rwM, depth: rdM } = spaceData.room;
  const rx = toPxX(-rwM / 2);
  const ry = toPxY(-rdM / 2);
  const rw = toW(rwM);
  const rh = toH(rdM);

  ctx.fillStyle = "#faf6ef";
  ctx.fillRect(rx, ry, rw, rh);
  ctx.strokeStyle = "#2b2620";
  ctx.lineWidth = 5;
  ctx.strokeRect(rx, ry, rw, rh);

  // Storefront header
  ctx.fillStyle = "#cfd5dc";
  ctx.fillRect(toPxX(-2.3), toPxY(-2.46), toW(1.44), 14);
  ctx.fillRect(toPxX(-0.72), toPxY(-2.46), toW(1.44), 14);
  ctx.fillRect(toPxX(0.86), toPxY(-2.46), toW(1.44), 14);
  ctx.fillStyle = "#1e242c";
  ctx.font = "700 17px -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Jendela Kaca", toPxX(-1.58), toPxY(-2.08));
  ctx.fillText("Pintu masuk kaca", toPxX(0), toPxY(-2.08));
  ctx.fillText("Jendela kaca", toPxX(1.58), toPxY(-2.08));

  const drawFixturePlan = (f, labelLines) => {
    const fx = toPxX(f.x - f.width / 2);
    const fy = toPxY(f.z - f.depth / 2);
    const fw = toW(f.width);
    const fh = toH(f.depth);
    ctx.fillStyle = "#dcd8d0";
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeStyle = "#7a7267";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(fx, fy, fw, fh);
    ctx.fillStyle = "#1f242b";
    ctx.font = "700 15px -apple-system, sans-serif";
    ctx.textAlign = "center";
    const startY = fy + fh / 2 - ((labelLines.length - 1) * 18) / 2 + 5;
    labelLines.forEach((line, idx) => {
      ctx.fillText(line, fx + fw / 2, startY + idx * 18);
    });
  };

  const { sideShowcase, verticalTower, mainShowcase, examDesk } = spaceData.fixtures;
  drawFixturePlan(sideShowcase, ["Etalase"]);
  drawFixturePlan(verticalTower, ["Etalase", "Vertikal", "4 level rak"]);
  drawFixturePlan(mainShowcase, ["Etalase"]);
  drawFixturePlan(examDesk, ["Meja", "Periksa"]);

  [
    [-0.78, -0.72],
    [-0.78, -0.02],
    [0.28, -0.02],
    [1.62, -0.02],
  ].forEach(([cx, cz]) => {
    ctx.beginPath();
    ctx.arc(toPxX(cx), toPxY(cz), 26, 0, Math.PI * 2);
    ctx.fillStyle = "#d4d0c9";
    ctx.fill();
    ctx.strokeStyle = "#8a8278";
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  ctx.fillStyle = "#c9c4bc";
  ctx.fillRect(toPxX(-2.34), toPxY(1.26), 14, toH(0.9));
  ctx.save();
  ctx.translate(toPxX(-1.95), toPxY(1.72));
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "#1f242b";
  ctx.font = "700 16px -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Lembar Periksa", 0, 0);
  ctx.restore();

  ctx.fillStyle = "#c9c4bc";
  ctx.fillRect(toPxX(-1.05), toPxY(2.26), toW(2.4), 14);
  ctx.fillStyle = "#1f242b";
  ctx.font = "700 18px -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Kaca", toPxX(0.15), toPxY(2.04));

  ctx.save();
  ctx.translate(toPxX(2.14), toPxY(-0.82));
  ctx.rotate(Math.PI / 2);
  ctx.fillText("Kaca", 0, 0);
  ctx.restore();

  ctx.textAlign = "left";
  ctx.fillStyle = "#aa0000";
  ctx.font = "700 24px -apple-system, sans-serif";
  ctx.fillText("OPTIK ZULFA 2  ·  DENAH LT. 01 (SKALA 1:50)", toPxX(-2.4), toPxY(-3.18));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Baked-look veined marble floor with warm sunlit window reflection & subtle corner AO falloff
function createMarbleFloorMaps() {
  const size = 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext("2d");

  ctx.fillStyle = "#ece4d6";
  ctx.fillRect(0, 0, size, size);
  rctx.fillStyle = "#2d2d2d";
  rctx.fillRect(0, 0, size, size);

  const tile = size / 4;
  for (let gx = 0; gx < 4; gx += 1) {
    for (let gy = 0; gy < 4; gy += 1) {
      const delta = ((gx * 7 + gy * 13) % 5) * 3 - 6;
      ctx.fillStyle = `rgb(${236 + delta}, ${228 + delta}, ${214 + delta})`;
      ctx.fillRect(gx * tile + 2, gy * tile + 2, tile - 4, tile - 4);
    }
  }

  for (let i = 0; i < 64; i += 1) {
    const sx = (i * 173) % size;
    const sy = (i * 251) % size;
    ctx.strokeStyle = i % 2 === 0 ? "rgba(156, 134, 106, 0.25)" : "rgba(255, 250, 242, 0.45)";
    ctx.lineWidth = 1.4 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(sx + 85, sy + 35, sx + 170, sy - 42, sx + 255, sy + 24);
    ctx.stroke();
  }

  ctx.strokeStyle = "#c4b8a4";
  ctx.lineWidth = 3;
  rctx.strokeStyle = "#dcdcdc";
  rctx.lineWidth = 5;
  for (let p = 0; p <= size; p += tile) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
    rctx.beginPath();
    rctx.moveTo(p, 0);
    rctx.lineTo(p, size);
    rctx.stroke();
    rctx.beginPath();
    rctx.moveTo(0, p);
    rctx.lineTo(size, p);
    rctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 2.5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.5, 2.5);
  return { map, roughnessMap };
}

// Warm architectural plaster wall with baked top/bottom Ambient Occlusion shading
function createPlasterWallTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, "#d8cec0"); // ceiling cove AO
  grad.addColorStop(0.08, "#efe7da");
  grad.addColorStop(0.52, "#e8dfd0");
  grad.addColorStop(0.9, "#dcd1bf");
  grad.addColorStop(1, "#c5b9a6"); // floor baseboard AO
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal corner shading
  const hGrad = ctx.createLinearGradient(0, 0, size, 0);
  hGrad.addColorStop(0, "rgba(70, 56, 40, 0.14)");
  hGrad.addColorStop(0.12, "rgba(70, 56, 40, 0)");
  hGrad.addColorStop(0.88, "rgba(70, 56, 40, 0)");
  hGrad.addColorStop(1, "rgba(70, 56, 40, 0.14)");
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i += 1) {
    const x = (i * 97) % size;
    const y = (i * 193) % size;
    const a = 0.02 + (i % 4) * 0.006;
    ctx.fillStyle = i % 2 === 0 ? `rgba(92, 78, 62, ${a})` : `rgba(255, 252, 245, ${a})`;
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWalnutWoodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  // Continuous growth rings with finer pores, shared by color, relief and gloss.
  const grain = ctx.createImageData(512, 512);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const line = y + 6 * Math.sin(x * 0.013 + y * 0.022) + 2 * Math.sin(x * 0.04 + y * 0.08);
      const pores = Math.sin(x * 17.3 + y * 81.7) * 43758.5453;
      const tone = 13 * Math.sin(line * 0.16) + 6 * Math.sin(line * 1.2) + 10 * (pores - Math.floor(pores));
      grain.data.set([91 + tone, 59 + tone * 0.78, 37 + tone * 0.6, 255], (y * 512 + x) * 4);
    }
  }
  ctx.putImageData(grain, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMirrorSheenTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#cfd8e3");
  grad.addColorStop(0.32, "#f0f5fa");
  grad.addColorStop(0.42, "#ffffff");
  grad.addColorStop(0.68, "#c2cedc");
  grad.addColorStop(1, "#aebbc9");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTrayFabricTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#e4dac9";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(116, 100, 80, 0.16)";
  ctx.lineWidth = 1;
  for (let p = 0; p < 256; p += 8) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(256, p);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCurtainTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "#2f3847");
  grad.addColorStop(0.25, "#59687d");
  grad.addColorStop(0.5, "#3e4c5e");
  grad.addColorStop(0.75, "#6f5d52");
  grad.addColorStop(1, "#2f3847");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = y % 128 === 0 ? "rgba(255,255,255,0.12)" : "rgba(180,40,56,0.16)";
    ctx.fillRect(0, y, 512, 22);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStripedChairTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#181c22";
  for (let y = 0; y < 256; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y + 12);
    ctx.lineTo(256, y);
    ctx.lineTo(256, y + 10);
    ctx.lineTo(128, y + 22);
    ctx.lineTo(0, y + 10);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSnellenLightboxTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 512, 768);

  const rows = [
    { text: "E", size: 112, y: 145 },
    { text: "F  P", size: 76, y: 245 },
    { text: "T  O  Z", size: 54, y: 332 },
    { text: "L  P  E  D", size: 42, y: 408 },
    { text: "P E C F D", size: 33, y: 476 },
    { text: "E D F C Z P", size: 26, y: 536 },
    { text: "F E L O P Z D", size: 21, y: 590 },
  ];

  ctx.fillStyle = "#111419";
  ctx.textAlign = "center";
  rows.forEach((r) => {
    ctx.font = `700 ${r.size}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillText(r.text, 256, r.y);
  });

  ctx.fillStyle = "#aa0000";
  ctx.fillRect(64, 650, 176, 18);
  ctx.fillStyle = "#15803d";
  ctx.fillRect(272, 650, 176, 18);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBoutiqueSignTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fdfbf7";
  ctx.fillRect(0, 0, 1024, 320);

  ctx.fillStyle = "#aa0000";
  ctx.fillRect(0, 0, 1024, 16);
  ctx.fillRect(0, 304, 1024, 16);

  ctx.fillStyle = "#aa0000";
  ctx.textBaseline = "middle";
  ctx.textAlign = "right";
  ctx.font = "700 108px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("Optik", 470, 146);

  ctx.textAlign = "left";
  ctx.font = "italic 400 118px Georgia, serif";
  ctx.fillText("Zulfa 2", 495, 148);

  ctx.fillStyle = "#4b5563";
  ctx.textAlign = "center";
  ctx.font = "600 26px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("JL. KH MAMUN NAWAWI KM03 · SERANG BARU", 512, 246);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createWallPosterTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0, "#f5f1fa");
  grad.addColorStop(0.55, "#4c3673");
  grad.addColorStop(1, "#2a1b47");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 384, 640);

  ctx.fillStyle = "#2a1b47";
  ctx.textAlign = "center";
  ctx.font = "700 42px -apple-system, sans-serif";
  ctx.fillText("OPTIK", 192, 92);
  ctx.fillText("ZULFA II", 192, 142);

  ctx.fillStyle = "#ffffff";
  ctx.font = "600 24px -apple-system, sans-serif";
  ctx.fillText("PERIKSA MATA", 192, 460);
  ctx.fillStyle = "#fde68a";
  ctx.font = "700 32px -apple-system, sans-serif";
  ctx.fillText("GRATIS", 192, 504);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStandeeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, "#111827");
  grad.addColorStop(1, "#1e3a5f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  ctx.fillStyle = "#aa0000";
  ctx.fillRect(0, 0, 256, 18);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 28px sans-serif";
  ctx.fillText("LENSA", 24, 88);
  ctx.font = "600 22px sans-serif";
  ctx.fillStyle = "#93c5fd";
  ctx.fillText("BLUERAY", 24, 138);
  ctx.fillText("PHOTOCROMIC", 24, 174);
  ctx.fillText("BLUECROMIC", 24, 210);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, "rgba(26, 20, 14, 0.42)");
  grad.addColorStop(0.55, "rgba(26, 20, 14, 0.16)");
  grad.addColorStop(1, "rgba(26, 20, 14, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function createLinearAOTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "rgba(32, 24, 16, 0.36)");
  grad.addColorStop(0.45, "rgba(32, 24, 16, 0.12)");
  grad.addColorStop(1, "rgba(32, 24, 16, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);
  return new THREE.CanvasTexture(canvas);
}

function createSunbeamTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "rgba(255, 232, 185, 0.24)");
  grad.addColorStop(0.5, "rgba(255, 224, 170, 0.1)");
  grad.addColorStop(1, "rgba(255, 224, 170, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Soft side fade
  ctx.globalCompositeOperation = "destination-in";
  const side = ctx.createLinearGradient(0, 0, 256, 0);
  side.addColorStop(0, "rgba(0,0,0,0)");
  side.addColorStop(0.22, "rgba(0,0,0,1)");
  side.addColorStop(0.78, "rgba(0,0,0,1)");
  side.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = side;
  ctx.fillRect(0, 0, 256, 512);
  return new THREE.CanvasTexture(canvas);
}

// Sculpted miniature eyeglasses with beveled rims, curved earpieces, and velvet display pads
function createDetailedMiniGlasses(frameColor, lensMat, isRect, standMat) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: frameColor,
    roughness: 0.18,
    metalness: 0.42,
  });

  if (standMat) {
    const pad = new THREE.Mesh(new RoundedBoxGeometry(0.145, 0.011, 0.115, 2, 0.003), standMat);
    pad.position.set(0, -0.024, -0.032);
    pad.receiveShadow = true;
    const riser = new THREE.Mesh(new RoundedBoxGeometry(0.022, 0.022, 0.018, 2, 0.004), standMat);
    riser.position.set(0, -0.011, -0.012);
    g.add(pad, riser);
  }

  [-0.032, 0.032].forEach((x) => {
    if (isRect) {
      const top = new THREE.Mesh(new RoundedBoxGeometry(0.052, 0.007, 0.009, 2, 0.002), mat);
      top.position.set(x, 0.017, 0);
      top.castShadow = true;
      const bot = new THREE.Mesh(new RoundedBoxGeometry(0.048, 0.006, 0.009, 2, 0.002), mat);
      bot.position.set(x, -0.017, 0);
      bot.castShadow = true;
      const sideL = new THREE.Mesh(new RoundedBoxGeometry(0.006, 0.036, 0.009, 2, 0.002), mat);
      sideL.position.set(x - 0.023, 0, 0);
      sideL.castShadow = true;
      const sideR = new THREE.Mesh(new RoundedBoxGeometry(0.006, 0.036, 0.009, 2, 0.002), mat);
      sideR.position.set(x + 0.023, 0, 0);
      sideR.castShadow = true;
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.03, 0.003), lensMat);
      lens.position.set(x, 0, 0);
      g.add(top, bot, sideL, sideR, lens);
    } else {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.0042, 10, 22), mat);
      rim.position.set(x, 0, 0);
      rim.castShadow = true;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.021, 18), lensMat);
      lens.position.set(x, 0, 0);
      g.add(rim, lens);
    }
  });

  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.018, 8), mat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.005, 0);
  bridge.castShadow = true;

  const templeGeo = new THREE.BoxGeometry(0.0042, 0.0052, 0.092);
  [-0.056, 0.056].forEach((x) => {
    const temple = new THREE.Mesh(templeGeo, mat);
    temple.position.set(x, 0.006, -0.045);
    temple.castShadow = true;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.0042, 0.012, 0.012), mat);
    tip.position.set(x, -0.001, -0.092);
    tip.rotation.x = 0.5;
    g.add(temple, tip);
  });

  g.add(bridge);
  return g;
}

function buildShowcaseFrame(width, height, depth, thickness, metalMat) {
  const group = new THREE.Group();
  const hw = width / 2;
  const hh = height / 2;
  const hd = depth / 2;

  [
    [-hw, -hd],
    [hw, -hd],
    [-hw, hd],
    [hw, hd],
  ].forEach(([x, z]) => {
    const post = new THREE.Mesh(new RoundedBoxGeometry(thickness, height, thickness, 2, 0.004), metalMat);
    post.position.set(x, 0, z);
    group.add(post);
  });

  [-hh, hh].forEach((y) => {
    [-hd, hd].forEach((z) => {
      const railX = new THREE.Mesh(new RoundedBoxGeometry(width + thickness, thickness, thickness, 2, 0.004), metalMat);
      railX.position.set(0, y, z);
      group.add(railX);
    });
    [-hw, hw].forEach((x) => {
      const railZ = new THREE.Mesh(new RoundedBoxGeometry(thickness, thickness, depth + thickness, 2, 0.004), metalMat);
      railZ.position.set(x, y, 0);
      group.add(railZ);
    });
  });

  return group;
}

function clampCameraPos(pos) {
  pos.x = THREE.MathUtils.clamp(pos.x, -2.15, 5.2);
  pos.y = THREE.MathUtils.clamp(pos.y, 0.65, 11.2);
  pos.z = THREE.MathUtils.clamp(pos.z, -5.8, 2.1);
}

export default function OptikBoutiqueEngine({
  scrollProgressRef,
  activeSpotId,
  freeOrbit,
  playIntro = true,
  introControlRef,
  onIntroState,
  onSelectSpot,
  pinRefs,
}) {
  const mountRef = useRef(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({ activeSpotId, freeOrbit });
  useEffect(() => {
    stateRef.current = { activeSpotId, freeOrbit };
  }, [activeSpotId, freeOrbit]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => {
        setWebglError(true);
        onIntroState?.({ active: false, progress: 1, stage: "WebGL tidak tersedia" });
      });
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.83;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(MOODS[0].bg);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(MOODS[0].fog, 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.32;

    const chapters = spaceData.chapters;
    const spots = spaceData.spots;
    const firstCam = chapters[0].camera;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shouldPlayIntro = playIntro && !prefersReducedMotion;

    const camera = new THREE.PerspectiveCamera(firstCam.fov, width / height, 0.1, 60);
    if (shouldPlayIntro) {
      camera.position.set(-0.2, 10.6, 0.16);
    } else {
      camera.position.set(...firstCam.eye);
    }

    // Reuse opaque depth for contact shading without a second geometry pass.
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), MOODS[0].bloom, 0.42, 1.18);
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    for (const target of [composer.readBuffer, composer.writeBuffer]) {
      target.depthTexture = new THREE.DepthTexture(target.width, target.height);
    }
    const contactPass = new ShaderPass({
      defines: { DIRECTIONS: width < 700 ? 4 : 8 },
      uniforms: {
        tDiffuse: { value: null },
        depthMap: { value: null },
        clipPlanes: { value: new THREE.Vector2(camera.near, camera.far) },
        projection: { value: new THREE.Vector2() },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse, depthMap;
        uniform vec2 clipPlanes, projection;
        varying vec2 vUv;
        float distanceAt(vec2 uv) {
          float depth = texture2D(depthMap, uv).x;
          return clipPlanes.x * clipPlanes.y / mix(clipPlanes.y, clipPlanes.x, depth);
        }
        float horizon(float dz, float radius) {
          return clamp(dz / length(vec2(dz, radius)), -1., 1.)
            * (1. - smoothstep(.06, .32, abs(dz)));
        }
        void main() {
          vec4 color = texture2D(tDiffuse, vUv);
          float z = distanceAt(vUv);
          float ao = 0.;
          // Opposing horizons cancel on flat, sloping surfaces.
          for (int i = 0; i < DIRECTIONS; ++i) {
            float a = float(i) * 1.2;
            float r = .012 + .072 * float(i) / float(DIRECTIONS);
            vec2 d = vec2(cos(a), sin(a)) * projection * r / z;
            float h = horizon(z - distanceAt(vUv + d), r)
                    + horizon(z - distanceAt(vUv - d), r);
            ao += max(h - .045, 0.);
          }
          color.rgb *= 1. - min(.54, ao * .84 / float(DIRECTIONS));
          gl_FragColor = color;
        }`,
    });
    function renderRoom() {
      contactPass.uniforms.depthMap.value = composer.readBuffer.depthTexture;
      const matrix = camera.projectionMatrix.elements;
      contactPass.uniforms.projection.value.set(matrix[0] / 2, matrix[5] / 2);
      composer.render();
    }
    composer.addPass(contactPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.maxPolarAngle = Math.PI / 2.04;
    controls.minDistance = 1.3;
    controls.maxDistance = 9.2;
    controls.target.set(...firstCam.aim);

    const eyePoints = chapters.map((c) => new THREE.Vector3(...c.camera.eye));
    const aimPoints = chapters.map((c) => new THREE.Vector3(...c.camera.aim));
    const eyeCurve = new THREE.CatmullRomCurve3(eyePoints, false, "centripetal", 0.45);
    const aimCurve = new THREE.CatmullRomCurve3(aimPoints, false, "centripetal", 0.45);

    const introEyeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2, 10.6, 0.16),
      new THREE.Vector3(3.2, 6.2, -1.8),
      new THREE.Vector3(...firstCam.eye),
    ]);
    const introAimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2, 0, 0),
      new THREE.Vector3(0, 0.55, 0.25),
      new THREE.Vector3(...firstCam.aim),
    ]);

    // Dramatic warm architectural lighting rig
    const hemi = new THREE.HemisphereLight(0xfffaf0, 0xb8a58e, MOODS[0].hemiInt);
    scene.add(hemi);

    const keySun = new THREE.DirectionalLight(MOODS[0].sun, MOODS[0].sunInt);
    keySun.position.set(...MOODS[0].sunPos);
    keySun.castShadow = true;
    keySun.shadow.mapSize.set(2048, 2048);
    keySun.shadow.camera.near = 0.5;
    keySun.shadow.camera.far = 22;
    keySun.shadow.camera.left = -5.2;
    keySun.shadow.camera.right = 5.2;
    keySun.shadow.camera.top = 5.2;
    keySun.shadow.camera.bottom = -5.2;
    keySun.shadow.bias = -0.0004;
    keySun.shadow.normalBias = 0.006;
    keySun.shadow.radius = 2.5;
    scene.add(keySun);

    const mainSpot = new THREE.PointLight(0xffebd0, MOODS[0].spotInt, 8.2, 1.45);
    mainSpot.position.set(-0.2, 2.48, 0.42);
    scene.add(mainSpot);

    const sideSpot = new THREE.PointLight(0xfff1dc, 1.15, 6.0, 1.5);
    sideSpot.position.set(-1.35, 2.45, -0.55);
    scene.add(sideSpot);

    const examSpot = new THREE.PointLight(0xeef6ff, MOODS[0].examInt, 6.5, 1.45);
    examSpot.position.set(1.2, 2.45, 1.35);
    scene.add(examSpot);

    const neonGlow = new THREE.PointLight(0xf43f5e, MOODS[0].neonInt, 4.2, 1.8);
    neonGlow.position.set(-0.22, 1.82, -2.12);
    scene.add(neonGlow);

    // Interactive hover focus light (moves smoothly over hovered showcase!)
    const hoverLight = new THREE.PointLight(0xffe4b8, 0, 3.2, 1.6);
    hoverLight.position.set(0, 1.8, 0);
    scene.add(hoverLight);

    const clickableMeshes = [];
    const disposableTextures = [];

    const world = new THREE.Group();
    scene.add(world);

    const { width: roomW, depth: roomD, height: roomH } = spaceData.room;
    const { sideShowcase, verticalTower, mainShowcase, examDesk } = spaceData.fixtures;

    // 1:1 Archival Floorplan sheet
    const planTex = createArchivalPlanTexture();
    disposableTextures.push(planTex);
    const planSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(9.2, 7.8),
      new THREE.MeshStandardMaterial({ map: planTex, roughness: 0.92 })
    );
    planSheet.rotation.x = -Math.PI / 2;
    planSheet.position.set(-0.35, -0.01, 0);
    planSheet.receiveShadow = true;
    world.add(planSheet);

    // Exterior sidewalk apron
    const sidewalkMat = new THREE.MeshStandardMaterial({
      color: 0xd0c7b9,
      roughness: 0.88,
      transparent: true,
      opacity: shouldPlayIntro ? 0 : 1,
    });
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(roomW + 1.8, 0.05, 1.55), sidewalkMat);
    sidewalk.position.set(0, -0.024, -(roomD / 2 + 0.78));
    sidewalk.receiveShadow = true;
    world.add(sidewalk);

    // Veined reflective ceramic marble floor
    const { map: floorMap, roughnessMap: floorRough } = createMarbleFloorMaps();
    disposableTextures.push(floorMap, floorRough);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorMap,
      roughnessMap: floorRough,
      bumpMap: floorRough,
      bumpScale: 0.003,
      roughness: 0.52,
      metalness: 0.03,
      transparent: true,
      opacity: shouldPlayIntro ? 0 : 1,
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.05, roomD), floorMat);
    floor.position.set(0, 0.02, 0);
    floor.receiveShadow = true;
    world.add(floor);

    // Architectural PBR textures & materials
    const plasterTex = createPlasterWallTexture();
    const walnutTex = createWalnutWoodTexture();
    const mirrorTex = createMirrorSheenTexture();
    const trayFabricTex = createTrayFabricTexture();
    const stripedChairTex = createStripedChairTexture();
    const linearAOTex = createLinearAOTexture();
    const sunbeamTex = createSunbeamTexture();
    const wallPosterTex = createWallPosterTexture();
    disposableTextures.push(
      plasterTex,
      walnutTex,
      mirrorTex,
      trayFabricTex,
      stripedChairTex,
      linearAOTex,
      sunbeamTex,
      wallPosterTex
    );

    const wallMat = new THREE.MeshStandardMaterial({ map: plasterTex, bumpMap: plasterTex, bumpScale: 0.0018, roughness: 0.88 });
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0xf4eee4,
      roughness: 0.9,
      transparent: true,
      opacity: shouldPlayIntro ? 0 : 1,
    });
    const trayMat = new THREE.MeshStandardMaterial({ map: trayFabricTex, bumpMap: trayFabricTex, bumpScale: 0.0006, roughness: 0.8 });
    const displayPadMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.42 });
    const moldingMat = new THREE.MeshStandardMaterial({ color: 0xd0c6b7, roughness: 0.54 });
    const aluminumMat = new THREE.MeshStandardMaterial({ color: 0xc2cbd6, roughness: 0.2, metalness: 0.86 });
    const darkAnodizedMat = new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.28, metalness: 0.65 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xedf1f7, roughness: 0.08, metalness: 0.96 });
    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xa60808, roughness: 0.28, metalness: 0.16 });
    const creamCabinetMat = new THREE.MeshStandardMaterial({ color: 0xe7dccb, roughness: 0.42 });
    const blueCabinetMat = new THREE.MeshStandardMaterial({ color: 0x1a6f94, roughness: 0.4 });
    const walnutMat = new THREE.MeshStandardMaterial({ map: walnutTex, roughnessMap: walnutTex, bumpMap: walnutTex, bumpScale: 0.0025, roughness: 0.9, metalness: 0.02 });
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0xc29b6b, roughness: 0.62 });
    const stripedFabricMat = new THREE.MeshStandardMaterial({
      map: stripedChairTex,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const whiteApplianceMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.28 });
    // Emissive > 1.0 triggers crisp subtle UnrealBloom ONLY on lights!
    const ledStripMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffe8c2,
      emissiveIntensity: 1.9,
      toneMapped: false,
    });
    const downlightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff0d6,
      emissiveIntensity: 1.65,
      toneMapped: false,
    });
    const vitrineGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xeaf4ff,
      transparent: true,
      depthWrite: false,
      opacity: 0.085,
      roughness: 0.14,
      metalness: 0.08,
      ior: 1.5,
      clearcoat: 1,
      clearcoatRoughness: 0.16,
    });
    // Clear head-on, stronger reflections at grazing angles (Schlick falloff).
    vitrineGlassMat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 5.0);
         diffuseColor.a += 0.42 * rim;
         outgoingLight = min(outgoingLight, vec3(1.8));
         #include <opaque_fragment>`
      );
    };
    const fallbackMirrorMat = new THREE.MeshStandardMaterial({
      map: mirrorTex,
      roughness: 0.07,
      metalness: 0.78,
    });
    // Crisp high-dynamic-range CubeCamera reflection captured inside the finished boutique (drives all 3 mirrors at 60fps!)
    const mirrorCubeRT = new THREE.WebGLCubeRenderTarget(256, {
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      type: THREE.HalfFloatType,
    });
    const mirrorCubeCamera = new THREE.CubeCamera(0.15, 25, mirrorCubeRT);
    mirrorCubeCamera.position.set(0.05, 1.56, 1.85);
    scene.add(mirrorCubeCamera);

    const liveMirrorMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef3f8,
      metalness: 0.92,
      roughness: 0.03,
      envMap: mirrorCubeRT.texture,
      envMapIntensity: 1.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
    });
    let mirrorCaptured = false;
    const miniLensMat = new THREE.MeshPhysicalMaterial({
      color: 0xa6d4ff,
      transparent: true,
      opacity: 0.46,
      roughness: 0.05,
      metalness: 0.14,
    });
    const aoStripMat = new THREE.MeshBasicMaterial({
      map: linearAOTex,
      transparent: true,
      depthWrite: false,
    });

    // Origami pivots anchored strictly on floor seams
    const frontWallPivot = makeOrigamiPivot(world, 0, 0.04, -2.42);
    const backWallPivot = makeOrigamiPivot(world, 0, 0.04, 2.38);
    const leftWallPivot = makeOrigamiPivot(world, -2.38, 0.04, 0);
    const rightWallPivot = makeOrigamiPivot(world, 2.38, 0.04, 0);

    const sideShowcasePivot = makeOrigamiPivot(world, sideShowcase.x + sideShowcase.width / 2, 0.04, sideShowcase.z);
    const verticalTowerPivot = makeOrigamiPivot(world, verticalTower.x, 0.04, verticalTower.z - verticalTower.depth / 2);
    const mainShowcasePivot = makeOrigamiPivot(world, mainShowcase.x, 0.04, mainShowcase.z - mainShowcase.depth / 2);
    const examDeskPivot = makeOrigamiPivot(world, examDesk.x, 0.04, examDesk.z - examDesk.depth / 2);
    const propsGroup = new THREE.Group();
    world.add(propsGroup);

    // 1. FRONT STOREFRONT (-Z = -2.42)
    [-2.35, -0.78, 0.78, 2.35].forEach((mx) => {
      const mullion = new THREE.Mesh(new RoundedBoxGeometry(0.075, 2.52, 0.085, 2, 0.008), aluminumMat);
      mullion.position.set(mx, 1.26, -2.42);
      mullion.castShadow = true;
      frontWallPivot.content.add(mullion);
    });
    const transom = new THREE.Mesh(new RoundedBoxGeometry(4.78, 0.09, 0.1, 2, 0.008), aluminumMat);
    transom.position.set(0, 2.5, -2.42);
    const fasciaBand = new THREE.Mesh(new RoundedBoxGeometry(4.86, 0.18, 0.14, 2, 0.012), crimsonMat);
    fasciaBand.position.set(0, 2.66, -2.44);
    const floorTrack = new THREE.Mesh(new THREE.BoxGeometry(4.78, 0.04, 0.09), aluminumMat);
    floorTrack.position.set(0, 0.04, -2.42);
    frontWallPivot.content.add(transom, fasciaBand, floorTrack);

    [
      { x: -1.565, w: 1.49 },
      { x: 1.565, w: 1.49 },
    ].forEach((p) => {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(p.w, 2.38, 0.02), vitrineGlassMat);
      pane.position.set(p.x, 1.25, -2.42);
      frontWallPivot.content.add(pane);
    });

    // Dynamic center glass door swinging cleanly OUTWARD onto sidewalk (+rotY -> -Z, zero camera obstruction!)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.74, 0.04, -2.42);
    doorPivot.rotation.y = 1.32;
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.38, 0.024), vitrineGlassMat);
    doorLeaf.position.set(0.71, 1.21, 0);
    const doorStileL = new THREE.Mesh(new RoundedBoxGeometry(0.04, 2.38, 0.04, 2, 0.005), aluminumMat);
    doorStileL.position.set(0.02, 1.21, 0);
    const doorStileR = new THREE.Mesh(new RoundedBoxGeometry(0.04, 2.38, 0.04, 2, 0.005), aluminumMat);
    doorStileR.position.set(1.4, 1.21, 0);
    const handleOut = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.56, 12), chromeMat);
    handleOut.position.set(1.26, 1.04, -0.055);
    const handleIn = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.56, 12), chromeMat);
    handleIn.position.set(1.26, 1.04, 0.055);
    doorPivot.add(doorLeaf, doorStileL, doorStileR, handleOut, handleIn);
    frontWallPivot.content.add(doorPivot);

    // Signature glowing pink-crimson neon eyeglasses sign mounted on center-left storefront (visibly reflected in back Kaca mirror!)
    const neonMat = new THREE.MeshStandardMaterial({
      color: 0xff4d82,
      emissive: 0xff1e62,
      emissiveIntensity: 2.3,
      toneMapped: false,
    });
    [-0.19, 0.19].forEach((nx) => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.02, 12, 32), neonMat);
      loop.position.set(-0.22 + nx, 1.84, -2.32);
      frontWallPivot.content.add(loop);
    });
    const neonBridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.028, 0.028), neonMat);
    neonBridge.position.set(-0.22, 1.88, -2.32);
    frontWallPivot.content.add(neonBridge);

    // Split AC unit above front-right window
    const acBody = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.24, 0.18, 3, 0.02), whiteApplianceMat);
    acBody.position.set(1.45, 2.38, -2.26);
    acBody.castShadow = true;
    const acVent = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.032, 0.02), darkAnodizedMat);
    acVent.position.set(1.45, 2.29, -2.165);
    frontWallPivot.content.add(acBody, acVent);

    // 2. BACK WALL (+Z = +2.38): Giant REAL-TIME Reflector Kaca Mirror + Brand Sign + Poster
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.14), wallMat);
    backWall.position.set(0, roomH / 2, 2.38);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    const backSkirt = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.12, 0.11, 0.025), moldingMat);
    backSkirt.position.set(0, 0.08, 2.3);
    const backCornice = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.02, 0.09, 0.18), moldingMat);
    backCornice.position.set(0, roomH - 0.04, 2.36);
    const coveLed = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.28, 0.026, 0.03), ledStripMat);
    coveLed.position.set(0, roomH - 0.11, 2.29);

    const backMirrorFrame = new THREE.Mesh(new RoundedBoxGeometry(1.88, 0.98, 0.045, 2, 0.008), darkAnodizedMat);
    backMirrorFrame.position.set(0.05, 1.56, 2.29);
    const backMirrorPane = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.88), liveMirrorMat);
    backMirrorPane.position.set(0.05, 1.56, 2.265);
    backMirrorPane.rotation.y = Math.PI;

    const signTex = createBoutiqueSignTexture();
    disposableTextures.push(signTex);
    const signBacking = new THREE.Mesh(new RoundedBoxGeometry(1.58, 0.46, 0.032, 2, 0.006), wallMat);
    signBacking.position.set(0.05, 2.34, 2.29);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 0.44),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.32 })
    );
    signFace.position.set(0.05, 2.34, 2.272);
    signFace.rotation.y = Math.PI;

    // Real-inspired optical boutique wall poster on back wall next to 4-tier rack
    const posterMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.92),
      new THREE.MeshStandardMaterial({ map: wallPosterTex, roughness: 0.48 })
    );
    posterMesh.position.set(-1.34, 1.62, 2.295);
    posterMesh.rotation.y = Math.PI;

    backWallPivot.content.add(
      backWall,
      backSkirt,
      backCornice,
      coveLed,
      backMirrorFrame,
      backMirrorPane,
      signBacking,
      signFace,
      posterMesh
    );

    // 3. LEFT WALL (-X = -2.38, Area Pribadi): Curtain + Glowing Lembar Periksa Snellen Lightbox
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, roomH, roomD), wallMat);
    leftWall.position.set(-2.38, roomH / 2, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    const leftCornice = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, roomD + 0.02), moldingMat);
    leftCornice.position.set(-2.36, roomH - 0.04, 0);

    const curtainTex = createCurtainTexture();
    disposableTextures.push(curtainTex);
    const curtainMat = new THREE.MeshStandardMaterial({ map: curtainTex, bumpMap: curtainTex, bumpScale: 0.001, roughness: 0.82 });
    curtainMat.emissive.setHex(0xffad74);
    curtainMat.emissiveMap = curtainTex;
    curtainMat.emissiveIntensity = 0.12;
    const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.05, 12), darkAnodizedMat);
    curtainRod.rotation.x = Math.PI / 2;
    curtainRod.position.set(-2.27, 2.42, -0.72);
    leftWallPivot.content.add(leftWall, leftCornice, curtainRod);

    for (let i = 0; i < 16; i += 1) {
      const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 2.34, 12), curtainMat);
      pleat.scale.set(0.62, 1, 1.12);
      pleat.position.set(-2.25 + (i % 2) * 0.022, 1.22, -1.66 + i * 0.125);
      pleat.castShadow = true;
      leftWallPivot.content.add(pleat);
    }

    const snellenTex = createSnellenLightboxTexture();
    disposableTextures.push(snellenTex);
    const snellenBox = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.88, 0.58, 2, 0.008), darkAnodizedMat);
    snellenBox.position.set(-2.29, 1.58, 1.68);
    const snellenFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.82),
      new THREE.MeshStandardMaterial({
        map: snellenTex,
        emissiveMap: snellenTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.08,
        roughness: 0.65,
      })
    );
    snellenFace.position.set(-2.258, 1.58, 1.68);
    snellenFace.rotation.y = Math.PI / 2;
    snellenFace.userData.spotId = "lembar-periksa";
    clickableMeshes.push(snellenFace);
    leftWallPivot.content.add(snellenBox, snellenFace);

    // 4. RIGHT WALL (+X = +2.38): Low Cutaway Sill + Front-Right REAL-TIME Reflector Kaca Mirror
    const rightSill = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, roomD), wallMat);
    rightSill.position.set(2.38, 0.21, 0);
    rightSill.receiveShadow = true;
    const rightCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, roomD + 0.02), moldingMat);
    rightCap.position.set(2.38, 0.43, 0);
    const mirrorPier = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.82, 1.68), wallMat);
    mirrorPier.position.set(2.38, 1.32, -0.82);
    mirrorPier.castShadow = true;
    const sideMirrorFrame = new THREE.Mesh(new RoundedBoxGeometry(0.04, 1.0, 1.36, 2, 0.008), darkAnodizedMat);
    sideMirrorFrame.position.set(2.3, 1.48, -0.82);
    const sideMirrorPane = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.9), liveMirrorMat);
    sideMirrorPane.position.set(2.278, 1.48, -0.82);
    sideMirrorPane.rotation.y = -Math.PI / 2;

    rightWallPivot.content.add(rightSill, rightCap, mirrorPier, sideMirrorFrame, sideMirrorPane);

    // 5. ARCHITECTURAL CEILING + RECESSED DOWNLIGHTS (fades transparently during overhead/diorama view!)
    const ceilingGroup = new THREE.Group();
    const ceilingSlab = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilingMat);
    ceilingSlab.rotation.x = Math.PI / 2;
    ceilingSlab.position.set(0, roomH, 0);
    ceilingGroup.add(ceilingSlab);

    [
      [-1.2, -1.0],
      [1.1, -1.0],
      [-1.2, 0.85],
      [1.1, 0.85],
    ].forEach(([dx, dz]) => {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.015, 20), aluminumMat);
      bezel.position.set(dx, roomH - 0.008, dz);
      const diffuser = new THREE.Mesh(new THREE.CircleGeometry(0.068, 20), downlightMat);
      diffuser.rotation.x = Math.PI / 2;
      diffuser.position.set(dx, roomH - 0.017, dz);
      ceilingGroup.add(bezel, diffuser);
    });
    world.add(ceilingGroup);

    // 6. SUBTLE VOLUMETRIC GOLDEN SUNLIGHT SHAFTS + FLOATING DUST MOTES (grazes floor, never washes out camera!)
    const sunbeamMat = new THREE.MeshBasicMaterial({
      map: sunbeamTex,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sunbeamGroup = new THREE.Group();
    [
      { x: -1.12, z: -1.42, w: 1.15, h: 2.5, rotX: 0.56, rotY: 0.26 },
      { x: 1.05, z: -1.55, w: 1.05, h: 2.35, rotX: 0.54, rotY: -0.22 },
    ].forEach((b) => {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.h), sunbeamMat);
      beam.position.set(b.x, 1.25, b.z);
      beam.rotation.set(b.rotX, b.rotY, 0);
      sunbeamGroup.add(beam);
    });
    propsGroup.add(sunbeamGroup);

    // Subtle floating sunlit dust particles
    const moteCount = 36;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePos[i * 3] = ((i * 73) % 100) / 25 - 2.0;
      motePos[i * 3 + 1] = 0.45 + ((i * 41) % 100) / 50;
      motePos[i * 3 + 2] = ((i * 59) % 100) / 25 - 2.0;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xffe8be,
      size: 0.02,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    propsGroup.add(motes);

    // Baked-look floor Ambient Occlusion strips along wall bases & showcases
    const contactTex = createContactShadowTexture();
    disposableTextures.push(contactTex);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
    });

    const addFloorAO = (x, z, w, d, rotY = 0) => {
      const ao = new THREE.Mesh(new THREE.PlaneGeometry(w, d), aoStripMat);
      ao.rotation.x = -Math.PI / 2;
      ao.rotation.z = rotY;
      ao.position.set(x, 0.047, z);
      propsGroup.add(ao);
    };
    addFloorAO(0, 2.18, roomW - 0.1, 0.34, Math.PI); // back wall base AO
    addFloorAO(-2.18, 0, roomD - 0.1, 0.34, -Math.PI / 2); // left wall base AO
    addFloorAO(mainShowcase.x, mainShowcase.z - mainShowcase.depth / 2 - 0.14, mainShowcase.width + 0.14, 0.32, 0);
    addFloorAO(mainShowcase.x, mainShowcase.z + mainShowcase.depth / 2 + 0.14, mainShowcase.width + 0.14, 0.32, Math.PI);
    addFloorAO(sideShowcase.x + sideShowcase.width / 2 + 0.14, sideShowcase.z, sideShowcase.depth + 0.14, 0.32, -Math.PI / 2);

    // Track lighting bar
    const trackBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.032, 0.05), darkAnodizedMat);
    trackBar.position.set(0, 2.66, -0.35);
    propsGroup.add(trackBar);
    [-1.45, -0.45, 0.55, 1.55].forEach((sx) => {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.046, 0.12, 16), darkAnodizedMat);
      can.position.set(sx, 2.58, -0.35);
      can.rotation.x = 0.34;
      const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), ledStripMat);
      bulb.position.set(sx, 2.52, -0.32);
      bulb.rotation.x = Math.PI / 2 + 0.34;
      propsGroup.add(can, bulb);
    });

    // The central track head washes the display, falling off toward the corners.
    const displayLight = new THREE.SpotLight(0xffe1b4, 4.6, 4, 0.63, 0.78, 2);
    displayLight.position.set(-0.45, 2.51, -0.32);
    displayLight.target.position.set(mainShowcase.x, 0.7, mainShowcase.z);
    propsGroup.add(displayLight, displayLight.target);

    const wallLight = new THREE.SpotLight(0xffd69f, 3.2, 3.2, 0.66, 0.92, 2);
    wallLight.position.set(1.1, roomH - 0.04, 0.85);
    wallLight.target.position.set(0.15, 2.18, 2.3);
    ceilingGroup.add(wallLight, wallLight.target);

    const framePalette = [0x14171f, 0x6b3519, 0x1e3a8a, 0xa80909, 0x64748b, 0xa17c3a];

    // ETALASE SAMPING (beveled blue base against left curtain wall)
    const sideBase = new THREE.Mesh(
      new RoundedBoxGeometry(sideShowcase.width, 0.56, sideShowcase.depth, 3, 0.014),
      blueCabinetMat
    );
    sideBase.position.set(sideShowcase.x, 0.31, sideShowcase.z);
    sideBase.castShadow = true;
    sideBase.receiveShadow = true;
    sideBase.userData.spotId = "etalase-vertikal";
    clickableMeshes.push(sideBase);

    const sideTray = new THREE.Mesh(
      new RoundedBoxGeometry(sideShowcase.width - 0.06, 0.04, sideShowcase.depth - 0.06, 2, 0.006),
      trayMat
    );
    sideTray.position.set(sideShowcase.x, 0.61, sideShowcase.z);
    sideTray.receiveShadow = true;
    const sideGlass = new THREE.Mesh(
      new THREE.BoxGeometry(sideShowcase.width - 0.02, 0.36, sideShowcase.depth - 0.02),
      vitrineGlassMat
    );
    sideGlass.position.set(sideShowcase.x, 0.79, sideShowcase.z);
    sideGlass.userData.spotId = "etalase-vertikal";
    clickableMeshes.push(sideGlass);
    const sideWire = buildShowcaseFrame(sideShowcase.width - 0.02, 0.36, sideShowcase.depth - 0.02, 0.026, aluminumMat);
    sideWire.position.set(sideShowcase.x, 0.79, sideShowcase.z);
    const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, sideShowcase.depth - 0.12), ledStripMat);
    sideLed.position.set(sideShowcase.x + 0.24, 0.94, sideShowcase.z);

    const standeeTex = createStandeeTexture();
    disposableTextures.push(standeeTex);
    const standee = new THREE.Mesh(
      new RoundedBoxGeometry(0.22, 0.34, 0.02, 2, 0.004),
      new THREE.MeshStandardMaterial({ map: standeeTex, roughness: 0.32 })
    );
    standee.position.set(sideShowcase.x + 0.02, 1.14, sideShowcase.z - 0.64);
    standee.rotation.y = Math.PI * 0.68;
    sideShowcasePivot.content.add(sideBase, sideTray, sideGlass, sideWire, sideLed, standee);

    for (let r = 0; r < sideShowcase.rows; r += 1) {
      for (let c = 0; c < sideShowcase.cols; c += 1) {
        const g = createDetailedMiniGlasses(
          framePalette[(r + c) % framePalette.length],
          miniLensMat,
          (r + c) % 2 === 0,
          displayPadMat
        );
        g.rotation.y = Math.PI / 2;
        g.position.set(sideShowcase.x - 0.12 + c * 0.22, 0.66, sideShowcase.z - 0.64 + r * 0.25);
        sideShowcasePivot.content.add(g);
      }
    }

    // ETALASE VERTIKAL 4 LEVEL RAK
    const towerBase = new THREE.Mesh(
      new RoundedBoxGeometry(verticalTower.width, 0.44, verticalTower.depth, 3, 0.014),
      creamCabinetMat
    );
    towerBase.position.set(verticalTower.x, 0.25, verticalTower.z);
    towerBase.castShadow = true;
    towerBase.userData.spotId = "etalase-vertikal";
    clickableMeshes.push(towerBase);

    const towerGlass = new THREE.Mesh(
      new THREE.BoxGeometry(verticalTower.width - 0.02, 1.54, verticalTower.depth - 0.02),
      vitrineGlassMat
    );
    towerGlass.position.set(verticalTower.x, 1.24, verticalTower.z);
    towerGlass.userData.spotId = "etalase-vertikal";
    clickableMeshes.push(towerGlass);

    const towerWire = buildShowcaseFrame(
      verticalTower.width - 0.02,
      1.54,
      verticalTower.depth - 0.02,
      0.03,
      aluminumMat
    );
    towerWire.position.set(verticalTower.x, 1.24, verticalTower.z);
    const towerLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.44, 0.018), ledStripMat);
    towerLed.position.set(verticalTower.x - 0.31, 1.24, verticalTower.z - 0.31);
    verticalTowerPivot.content.add(towerBase, towerGlass, towerWire, towerLed);

    for (let levelIdx = 0; levelIdx < verticalTower.shelves; levelIdx += 1) {
      const sy = 0.49 + levelIdx * 0.38;
      const shelf = new THREE.Mesh(
        new THREE.BoxGeometry(verticalTower.width - 0.07, 0.016, verticalTower.depth - 0.07),
        levelIdx === 0 ? trayMat : vitrineGlassMat
      );
      shelf.position.set(verticalTower.x, sy, verticalTower.z);
      verticalTowerPivot.content.add(shelf);

      if (levelIdx < verticalTower.frameLevels) {
        for (let i = 0; i < verticalTower.rowsPerLevel; i += 1) {
          for (let j = 0; j < verticalTower.colsPerLevel; j += 1) {
            const g = createDetailedMiniGlasses(
              framePalette[(i + j + levelIdx * 2) % framePalette.length],
              miniLensMat,
              (i + levelIdx) % 2 === 0,
              displayPadMat
            );
            g.rotation.y = Math.PI;
            g.position.set(verticalTower.x - 0.19 + i * 0.19, sy + 0.04, verticalTower.z - 0.14 + j * 0.26);
            verticalTowerPivot.content.add(g);
          }
        }
      } else {
        const cleanBox = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.15, 0.15, 2, 0.008), whiteApplianceMat);
        cleanBox.position.set(verticalTower.x - 0.14, sy + 0.085, verticalTower.z - 0.04);
        const caseDark = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.06, 0.09, 2, 0.008), darkAnodizedMat);
        caseDark.position.set(verticalTower.x + 0.14, sy + 0.04, verticalTower.z + 0.08);
        const caseRed = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.055, 0.09, 2, 0.008), crimsonMat);
        caseRed.position.set(verticalTower.x + 0.14, sy + 0.1, verticalTower.z + 0.08);
        const spray = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.15, 14), chromeMat);
        spray.position.set(verticalTower.x + 0.16, sy + 0.085, verticalTower.z - 0.12);
        verticalTowerPivot.content.add(cleanBox, caseDark, caseRed, spray);
      }
    }

    // ETALASE UTAMA (beveled cream cabinet + warm LED strip + crimson mirror + trial kit)
    const mainBase = new THREE.Mesh(
      new RoundedBoxGeometry(mainShowcase.width, 0.5, mainShowcase.depth, 3, 0.016),
      creamCabinetMat
    );
    mainBase.position.set(mainShowcase.x, 0.37, mainShowcase.z);
    mainBase.castShadow = true;
    mainBase.receiveShadow = true;
    mainBase.userData.spotId = "etalase-utama";
    clickableMeshes.push(mainBase);

    // Recessed toe kick and walnut reveals break up the uninterrupted laminate.
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(mainShowcase.width - 0.08, 0.08, mainShowcase.depth - 0.06),
      darkAnodizedMat
    );
    plinth.position.set(mainShowcase.x, 0.085, mainShowcase.z);
    mainShowcasePivot.content.add(plinth);
    for (const y of [0.12, 0.585]) {
      const trim = new THREE.Mesh(
        new RoundedBoxGeometry(mainShowcase.width + 0.008, 0.045, mainShowcase.depth + 0.008, 2, 0.004),
        walnutMat
      );
      trim.position.set(mainShowcase.x, y, mainShowcase.z);
      trim.receiveShadow = true;
      mainShowcasePivot.content.add(trim);
    }
    const mainTray = new THREE.Mesh(
      new RoundedBoxGeometry(mainShowcase.width - 0.06, 0.04, mainShowcase.depth - 0.06, 2, 0.006),
      trayMat
    );
    mainTray.position.set(mainShowcase.x, 0.64, mainShowcase.z);
    mainTray.receiveShadow = true;
    const mainGlass = new THREE.Mesh(
      new THREE.BoxGeometry(mainShowcase.width, 0.36, mainShowcase.depth),
      vitrineGlassMat
    );
    mainGlass.position.set(mainShowcase.x, 0.82, mainShowcase.z);
    mainGlass.userData.spotId = "etalase-utama";
    clickableMeshes.push(mainGlass);
    const mainWire = buildShowcaseFrame(mainShowcase.width, 0.36, mainShowcase.depth, 0.028, aluminumMat);
    mainWire.position.set(mainShowcase.x, 0.82, mainShowcase.z);
    const mainLed = new THREE.Mesh(new THREE.BoxGeometry(mainShowcase.width - 0.1, 0.015, 0.02), ledStripMat);
    mainLed.position.set(mainShowcase.x, 0.97, mainShowcase.z - 0.28);
    mainShowcasePivot.content.add(mainBase, mainTray, mainGlass, mainWire, mainLed);

    for (let r = 0; r < mainShowcase.rows; r += 1) {
      for (let c = 0; c < mainShowcase.cols; c += 1) {
        const g = createDetailedMiniGlasses(
          framePalette[(r + c * 3) % framePalette.length],
          miniLensMat,
          r % 2 === 0,
          displayPadMat
        );
        g.rotation.y = Math.PI;
        g.position.set(mainShowcase.x - 0.78 + r * 0.26, 0.69, mainShowcase.z - 0.14 + c * 0.25);
        mainShowcasePivot.content.add(g);
      }
    }

    const redMirrorGroup = new THREE.Group();
    redMirrorGroup.position.set(mainShowcase.x + 0.42, 1.15, mainShowcase.z - 0.04);
    redMirrorGroup.rotation.y = Math.PI;
    const redFrame = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.31, 0.026, 2, 0.006), crimsonMat);
    redFrame.rotation.x = -0.18;
    redFrame.castShadow = true;
    const redGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.26), liveMirrorMat);
    redGlass.position.set(0, 0, 0.015);
    redFrame.add(redGlass);
    const mirrorStand = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.23, 0.016, 2, 0.004), crimsonMat);
    mirrorStand.position.set(0, -0.05, -0.075);
    mirrorStand.rotation.x = 0.36;
    redMirrorGroup.add(redFrame, mirrorStand);

    const trialGroup = new THREE.Group();
    trialGroup.position.set(mainShowcase.x - 0.06, 1.0, mainShowcase.z + 0.04);
    trialGroup.rotation.y = Math.PI;
    const trialBase = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.08, 0.25, 2, 0.008), darkAnodizedMat);
    trialBase.position.y = 0.04;
    trialBase.castShadow = true;
    const trialVelvet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.01, 0.21), crimsonMat);
    trialVelvet.position.y = 0.082;
    const trialLid = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.22, 0.02, 2, 0.006), darkAnodizedMat);
    trialLid.position.set(0, 0.17, -0.12);
    trialLid.rotation.x = -0.22;
    trialGroup.add(trialBase, trialVelvet, trialLid);
    for (let tx = 0; tx < 6; tx += 1) {
      for (let tz = 0; tz < 3; tz += 1) {
        const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 8, 14), chromeMat);
        lensRing.position.set(-0.13 + tx * 0.052, 0.098, -0.055 + tz * 0.055);
        trialGroup.add(lensRing);
      }
    }

    const stampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.035, 16), darkAnodizedMat);
    stampBase.position.set(mainShowcase.x + 0.72, 1.02, mainShowcase.z + 0.06);
    const stampKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.016, 0.055, 16), crimsonMat);
    stampKnob.position.set(mainShowcase.x + 0.72, 1.06, mainShowcase.z + 0.06);
    const whiteCase = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.045, 0.07, 2, 0.012), whiteApplianceMat);
    whiteCase.position.set(mainShowcase.x + 0.66, 1.022, mainShowcase.z - 0.1);
    whiteCase.rotation.y = 0.22;
    mainShowcasePivot.content.add(redMirrorGroup, trialGroup, stampBase, stampKnob, whiteCase);

    // MEJA PERIKSA (beveled walnut grain top + laptop + standee)
    const deskTop = new THREE.Mesh(
      new RoundedBoxGeometry(examDesk.width, 0.05, examDesk.depth, 3, 0.01),
      walnutMat
    );
    deskTop.position.set(examDesk.x, 0.78, examDesk.z);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskTop.userData.spotId = "meja-periksa";
    clickableMeshes.push(deskTop);
    examDeskPivot.content.add(deskTop);

    [
      [-0.5, -0.26],
      [0.5, -0.26],
      [-0.5, 0.26],
      [0.5, 0.26],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new RoundedBoxGeometry(0.042, 0.77, 0.042, 2, 0.006), darkAnodizedMat);
      leg.position.set(examDesk.x + lx, 0.385, examDesk.z + lz);
      leg.castShadow = true;
      examDeskPivot.content.add(leg);
    });

    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(examDesk.x - 0.1, 0.815, examDesk.z + 0.02);
    laptopGroup.rotation.y = 0.06;
    const laptopBase = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.016, 0.24, 2, 0.004), darkAnodizedMat);
    const laptopLid = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.23, 0.012, 2, 0.004), darkAnodizedMat);
    laptopLid.position.set(0, 0.11, -0.11);
    laptopLid.rotation.x = -0.2;
    const laptopScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.33, 0.2),
      new THREE.MeshBasicMaterial({ color: 0xdbeafe })
    );
    laptopScreen.position.set(0, 0, 0.007);
    laptopLid.add(laptopScreen);
    laptopGroup.add(laptopBase, laptopLid);

    const deskStandee = new THREE.Mesh(
      new RoundedBoxGeometry(0.22, 0.3, 0.018, 2, 0.004),
      new THREE.MeshStandardMaterial({ map: standeeTex, roughness: 0.32 })
    );
    deskStandee.position.set(examDesk.x + 0.34, 0.96, examDesk.z - 0.04);
    deskStandee.rotation.y = Math.PI - 0.18;
    examDeskPivot.content.add(laptopGroup, deskStandee);

    // 4 Customer Chairs + 1 Staff Chair with soft grounded contact shadows
    [
      { x: -0.78, z: -0.72, rot: -Math.PI / 2, style: "shell" },
      { x: -0.78, z: -0.02, rot: 0.14, style: "shell" },
      { x: 0.28, z: -0.02, rot: -0.16, style: "shell" },
      { x: 1.62, z: -0.02, rot: 0.34, style: "striped" },
      { x: 1.64, z: 1.44, rot: Math.PI, style: "staff" },
    ].forEach(({ x, z, rot, style }) => {
      const chair = new THREE.Group();
      const seatMat =
        style === "striped" ? stripedFabricMat : style === "staff" ? crimsonMat : darkAnodizedMat;
      const legMat = style === "striped" ? bambooMat : chromeMat;

      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.055, 28), seatMat);
      seat.position.y = 0.46;
      seat.castShadow = true;
      chair.add(seat);

      const backH = style === "striped" ? 0.44 : 0.34;
      const back = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.23, backH, 28, 1, true, Math.PI * 0.65, Math.PI * 0.7),
        seatMat
      );
      back.position.y = 0.46 + backH / 2;
      back.material.side = THREE.DoubleSide;
      chair.add(back);

      for (let i = 0; i < 4; i += 1) {
        const angle = (i * Math.PI) / 2 + Math.PI / 4;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.47, 12), legMat);
        leg.position.set(Math.cos(angle) * 0.16, 0.23, Math.sin(angle) * 0.16);
        leg.rotation.z = Math.cos(angle) * -0.12;
        leg.rotation.x = Math.sin(angle) * 0.12;
        leg.castShadow = true;
        chair.add(leg);
      }

      chair.position.set(x, 0.04, z);
      chair.rotation.y = rot;
      const chairShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.74), contactMat);
      chairShadow.rotation.x = -Math.PI / 2;
      chairShadow.position.set(x, 0.048, z);
      propsGroup.add(chair, chairShadow);
    });

    // Intro timeline state
    let introTime = shouldPlayIntro ? 0 : INTRO_DURATION;
    let introFinished = !shouldPlayIntro;

    function applyOrigamiIntro(t) {
      const u = THREE.MathUtils.clamp(t / INTRO_DURATION, 0, 1);
      setFoldHinge(backWallPivot, (u - 0.12) / 0.36, "x", Math.PI / 2);
      setFoldHinge(leftWallPivot, (u - 0.18) / 0.36, "z", Math.PI / 2);
      setFoldHinge(rightWallPivot, (u - 0.23) / 0.34, "z", -Math.PI / 2);
      setFoldHinge(frontWallPivot, (u - 0.28) / 0.36, "x", -Math.PI / 2);

      const floorU = smoothstep((u - 0.38) / 0.26);
      floorMat.opacity = floorU;
      sidewalkMat.opacity = floorU;

      setFoldHinge(sideShowcasePivot, (u - 0.46) / 0.3, "z", -Math.PI / 2);
      setFoldHinge(verticalTowerPivot, (u - 0.51) / 0.3, "x", -Math.PI / 2);
      setFoldHinge(mainShowcasePivot, (u - 0.55) / 0.3, "x", -Math.PI / 2);
      setFoldHinge(examDeskPivot, (u - 0.6) / 0.3, "x", -Math.PI / 2);

      const propsU = smoothstep((u - 0.68) / 0.26);
      propsGroup.visible = propsU > 0.02;
      propsGroup.position.y = (1 - easeFold(propsU)) * -0.18;

      const camU = smoothstep((u - 0.14) / 0.86);
      introEyeCurve.getPoint(camU, camera.position);
      introAimCurve.getPoint(camU, controls.target);
      camera.fov = THREE.MathUtils.lerp(48, firstCam.fov, camU);
      camera.updateProjectionMatrix();

      const locked = u >= 0.999;
      ceilingGroup.visible = locked;
      if (locked && !mirrorCaptured) {
        backMirrorPane.visible = false;
        sideMirrorPane.visible = false;
        mirrorCubeCamera.update(renderer, scene);
        backMirrorPane.visible = true;
        sideMirrorPane.visible = true;
        mirrorCaptured = true;
      }
    }

    if (!shouldPlayIntro) {
      applyOrigamiIntro(INTRO_DURATION);
      onIntroState?.({ active: false, progress: 1, stage: "Siap" });
    } else {
      applyOrigamiIntro(0);
      onIntroState?.({ active: true, progress: 0, stage: "Membaca denah" });
    }

    if (introControlRef) {
      introControlRef.current = {
        skip: () => {
          introTime = INTRO_DURATION;
          introFinished = true;
          applyOrigamiIntro(INTRO_DURATION);
          onIntroState?.({ active: false, progress: 1, stage: "Siap" });
        },
        replay: () => {
          introTime = 0;
          introFinished = false;
          applyOrigamiIntro(0);
          onIntroState?.({ active: true, progress: 0, stage: "Membaca denah" });
        },
      };
    }

    // Hover micro-orbit + live showcase highlight + click raycasting
    const hover = { x: 0, y: 0, tx: 0, ty: 0 };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredSpotId = null;
    let downPos = { x: 0, y: 0 };

    const spotCenters = {
      "etalase-vertikal": new THREE.Vector3(-1.7, 1.45, 0.2),
      "etalase-utama": new THREE.Vector3(-0.18, 1.45, 0.52),
      "meja-periksa": new THREE.Vector3(1.56, 1.42, 0.65),
      "lembar-periksa": new THREE.Vector3(-1.85, 1.62, 1.65),
    };

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      hover.tx = -nx * 0.16;
      hover.ty = -ny * 0.09;

      if (introFinished && !stateRef.current.freeOrbit) {
        pointer.x = nx;
        pointer.y = -ny;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        const hitSpot = hits.length > 0 ? hits[0].object.userData.spotId : null;
        hoveredSpotId = hitSpot;
        renderer.domElement.style.cursor = hitSpot ? "pointer" : "default";
      }
    };
    const onPointerLeave = () => {
      hover.tx = 0;
      hover.ty = 0;
      hoveredSpotId = null;
      renderer.domElement.style.cursor = "default";
    };
    const onPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e) => {
      if (!introFinished || Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.spotId) {
        onSelectSpot?.(hits[0].object.userData.spotId);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const tempEye = new THREE.Vector3();
    const tempAim = new THREE.Vector3();
    const curveEye = new THREE.Vector3();
    const curveAim = new THREE.Vector3();
    const spotEye = new THREE.Vector3();
    const spotAim = new THREE.Vector3();
    const pinVec = new THREE.Vector3();
    const cBgA = new THREE.Color();
    const cBgB = new THREE.Color();
    const sunEnd = new THREE.Vector3();
    const cSunA = new THREE.Color();
    const cSunB = new THREE.Color();

    let lastStageLabel = "";
    let lastTime = performance.now();
    let frameId = 0;

    const animate = (now) => {
      frameId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!introFinished) {
        introTime = Math.min(INTRO_DURATION, introTime + dt);
        applyOrigamiIntro(introTime);
        const pct = introTime / INTRO_DURATION;
        const stage =
          pct < 0.25 ? "Membaca denah" : pct < 0.62 ? "Menegakkan dinding" : "Menata etalase";
        if (stage !== lastStageLabel || introTime >= INTRO_DURATION) {
          lastStageLabel = stage;
          if (introTime >= INTRO_DURATION) {
            introFinished = true;
            onIntroState?.({ active: false, progress: 1, stage: "Siap" });
          } else {
            onIntroState?.({ active: true, progress: pct, stage });
          }
        }
        controls.enabled = false;
        controls.update();
        renderRoom();
        return;
      }

      const damp = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 6.8);
      const u = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
      const segs = chapters.length - 1;
      const scaled = u * segs;
      const i0 = Math.min(Math.floor(scaled), segs - 1);
      const lt = scaled - i0;
      const smoothT = smoothstep(lt);
      const arcWeight = Math.sin(lt * Math.PI) * 0.65;

      // Continuous dramatic lighting + Bloom mood blend
      const mA = MOODS[i0];
      const mB = MOODS[i0 + 1];
      cBgA.set(mA.bg);
      cBgB.set(mB.bg);
      bgColor.copy(cBgA).lerp(cBgB, smoothT);
      scene.fog.color.copy(bgColor);

      cSunA.set(mA.sun);
      cSunB.set(mB.sun);
      keySun.position.fromArray(mA.sunPos).lerp(sunEnd.fromArray(mB.sunPos), smoothT);
      keySun.color.copy(cSunA).lerp(cSunB, smoothT);
      keySun.intensity = THREE.MathUtils.lerp(mA.sunInt, mB.sunInt, smoothT);
      hemi.intensity = THREE.MathUtils.lerp(mA.hemiInt, mB.hemiInt, smoothT);
      mainSpot.intensity = THREE.MathUtils.lerp(mA.spotInt, mB.spotInt, smoothT);
      examSpot.intensity = THREE.MathUtils.lerp(mA.examInt, mB.examInt, smoothT);
      neonGlow.intensity = THREE.MathUtils.lerp(mA.neonInt, mB.neonInt, smoothT);
      bloomPass.strength = THREE.MathUtils.lerp(mA.bloom, mB.bloom, smoothT);

      // Dynamic interactive details: outward door swing on scroll + drifting dust motes + hover glow
      const targetDoorRot = THREE.MathUtils.lerp(1.25, 1.58, Math.min(1, u * 3.5));
      doorPivot.rotation.y += (targetDoorRot - doorPivot.rotation.y) * damp;
      if (!prefersReducedMotion) {
        motes.rotation.y = now * 0.00004;
        motes.position.y = Math.sin(now * 0.0006) * 0.05;
      }

      const highlightTarget = hoveredSpotId ? spotCenters[hoveredSpotId] : null;
      if (highlightTarget) {
        hoverLight.position.lerp(highlightTarget, damp);
        hoverLight.intensity += (1.6 - hoverLight.intensity) * damp;
      } else {
        hoverLight.intensity += (0 - hoverLight.intensity) * damp;
      }

      const { activeSpotId: spotId, freeOrbit: isOrbit } = stateRef.current;
      controls.enabled = isOrbit;
      const touchAction = isOrbit ? "none" : "pan-y";
      if (renderer.domElement.style.touchAction !== touchAction) {
        renderer.domElement.style.touchAction = touchAction;
      }

      if (isOrbit) {
        controls.update();
        clampCameraPos(camera.position);
      } else if (spotId) {
        const spot = spots.find((s) => s.id === spotId);
        if (spot) {
          spotEye.set(...spot.inspectCamera.eye);
          spotAim.set(...spot.inspectCamera.aim);
          camera.position.lerp(spotEye, damp);
          controls.target.lerp(spotAim, damp);
          const targetFov = spot.inspectCamera.fov;
          if (Math.abs(camera.fov - targetFov) > 0.04) {
            camera.fov += (targetFov - camera.fov) * damp;
            camera.updateProjectionMatrix();
          }
        }
        controls.update();
      } else {
        hover.x += (hover.tx - hover.x) * damp;
        hover.y += (hover.ty - hover.y) * damp;

        eyeCurve.getPoint(u, curveEye);
        aimCurve.getPoint(u, curveAim);
        tempEye.copy(eyePoints[i0]).lerp(eyePoints[i0 + 1], smoothT).lerp(curveEye, arcWeight);
        tempAim.copy(aimPoints[i0]).lerp(aimPoints[i0 + 1], smoothT).lerp(curveAim, arcWeight);

        if (!prefersReducedMotion) {
          tempEye.x += hover.x;
          tempEye.y += hover.y;
        }
        clampCameraPos(tempEye);

        camera.position.lerp(tempEye, damp);
        controls.target.lerp(tempAim, damp);

        const targetFov = THREE.MathUtils.lerp(
          chapters[i0].camera.fov,
          chapters[i0 + 1].camera.fov,
          smoothT
        );
        if (Math.abs(camera.fov - targetFov) > 0.04) {
          camera.fov += (targetFov - camera.fov) * damp;
          camera.updateProjectionMatrix();
        }
        controls.update();
      }

      // Smart architectural ceiling dissolve: opaque when inside (y < 2.55), invisible for diorama overview!
      const ceilAlpha = 1 - smoothstep((camera.position.y - 2.35) / 0.55);
      ceilingGroup.visible = ceilAlpha > 0.03;
      ceilingMat.opacity = ceilAlpha;

      // Project 3D fixture hotspots directly into HUD DOM refs at 60fps
      if (pinRefs?.current) {
        const cw = container.clientWidth || width;
        const ch = container.clientHeight || height;
        const topSafe = cw < 640 ? 116 : 76;
        spots.forEach((spot) => {
          const el = pinRefs.current[spot.id];
          if (!el) return;
          pinVec.set(...spot.pin).project(camera);
          const inFront = pinVec.z < 1 && pinVec.z > -1;
          const sx = (pinVec.x * 0.5 + 0.5) * cw;
          const sy = (-pinVec.y * 0.5 + 0.5) * ch;
          const visible = inFront && sx > 32 && sx < cw - 32 && sy > topSafe && sy < ch - 84;
          el.style.opacity = visible ? "1" : "0";
          el.style.pointerEvents = visible ? "auto" : "none";
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        });
      }

      renderRoom();
    };

    const visibility = new IntersectionObserver(([entry]) => {
      window.cancelAnimationFrame(frameId);
      if (entry.isIntersecting) {
        lastTime = performance.now();
        frameId = window.requestAnimationFrame(animate);
      }
    });
    visibility.observe(container);

    return () => {
      visibility.disconnect();
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      contactPass.dispose();
      bloomPass.dispose();
      outputPass.dispose();
      keySun.shadow.dispose();
      composer.dispose();
      mirrorCubeRT.dispose();
      envRT.dispose();
      pmrem.dispose();
      disposableTextures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [introControlRef, onIntroState, onSelectSpot, pinRefs, playIntro, scrollProgressRef]);

  if (webglError) {
    return (
      <div className="tour-fallback" role="status">
        <p>Pratinjau 3D memerlukan dukungan WebGL.</p>
      </div>
    );
  }

  return <div ref={mountRef} className="tour-canvas-mount" aria-label="Tur ruang 3D Optik Zulfa 2" />;
}
