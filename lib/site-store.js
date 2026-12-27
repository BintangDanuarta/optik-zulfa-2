import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { customerTestimonials as initialTestimonials, faqs as initialFaqs } from "../data/store";

const DATA_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.CATALOG_DATA_DIR || "storage");
const TESTIMONIALS_FILE = path.join(DATA_DIR, "testimonials.json");
const FAQS_FILE = path.join(DATA_DIR, "faqs.json");
const VISITS_FILE = path.join(DATA_DIR, "visits.json");

const PAGE_LABELS = Object.assign(Object.create(null), {
  "/": "Beranda",
  "/artikel": "Artikel & Panduan",
  "/jelajah-3d": "Jelajah Ruang 3D",
  "/koleksi": "Katalog Kacamata",
  "/promo-150rb": "Paket Rp150.000",
  "/asuransi-pt": "Asuransi Perusahaan",
  "/kopkar": "Proposal Kopkar",
});

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const MAX_PENDING_EVENTS = 500;
const FLUSH_INTERVAL_MS = 3000;

async function readJsonFile(filePath, fallback) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return fallback;
  }
}

async function atomicWriteJson(filePath, data) {
  await mkdir(path.dirname(filePath), { recursive: true });
  const temp = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}.tmp`;
  await writeFile(temp, JSON.stringify(data, null, 2), { mode: 0o600 });
  await rename(temp, filePath);
}

function getJakartaDateString(offsetDays = 0) {
  const now = new Date();
  const jakartaMs = now.getTime() + 7 * 60 * 60 * 1000 - offsetDays * 24 * 60 * 60 * 1000;
  const d = new Date(jakartaMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDayShort(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${DAY_NAMES[dt.getUTCDay()]}, ${d} ${MONTH_NAMES[m - 1]}`;
}

export async function getTestimonials() {
  const items = await readJsonFile(TESTIMONIALS_FILE, null);
  return Array.isArray(items) ? items : initialTestimonials;
}

export async function saveTestimonials(items) {
  await atomicWriteJson(TESTIMONIALS_FILE, items);
}

export async function getFaqs() {
  const items = await readJsonFile(FAQS_FILE, null);
  return Array.isArray(items) ? items : initialFaqs;
}

export async function saveFaqs(items) {
  await atomicWriteJson(FAQS_FILE, items);
}

function defaultVisitsState() {
  return {
    totalViews: 0,
    totalWaClicks: 0,
    daily: {},
  };
}

let pendingEvents = [];
let flushTimer = null;
let flushInFlight = Promise.resolve();

async function flushPendingVisits() {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (pendingEvents.length === 0) return flushInFlight;

  const batch = pendingEvents;
  pendingEvents = [];

  flushInFlight = flushInFlight
    .catch(() => undefined)
    .then(async () => {
      const state = await readJsonFile(VISITS_FILE, defaultVisitsState());
      if (!state.daily || typeof state.daily !== "object") state.daily = {};

      for (const evt of batch) {
        const dayKey = evt.dayKey;
        if (!Object.hasOwn(state.daily, dayKey)) {
          state.daily[dayKey] = { views: 0, waClicks: 0, uniques: [], pages: {} };
        }
        const dayEntry = state.daily[dayKey];
        if (!Array.isArray(dayEntry.uniques)) dayEntry.uniques = [];
        if (!dayEntry.pages || typeof dayEntry.pages !== "object") dayEntry.pages = {};

        if (evt.type === "whatsapp") {
          state.totalWaClicks = Number(state.totalWaClicks || 0) + 1;
          dayEntry.waClicks = Number(dayEntry.waClicks || 0) + 1;
        } else {
          const cleanPath = Object.hasOwn(PAGE_LABELS, evt.pathname) ? evt.pathname : "/";
          state.totalViews = Number(state.totalViews || 0) + 1;
          dayEntry.views = Number(dayEntry.views || 0) + 1;
          const prevCount = Object.hasOwn(dayEntry.pages, cleanPath)
            ? Number(dayEntry.pages[cleanPath] || 0)
            : 0;
          dayEntry.pages[cleanPath] = prevCount + 1;
          if (
            evt.visitorHash &&
            !dayEntry.uniques.includes(evt.visitorHash) &&
            dayEntry.uniques.length < 2500
          ) {
            dayEntry.uniques.push(evt.visitorHash);
          }
        }
      }

      // Prune entries older than 60 days so file stays small
      const keys = Object.keys(state.daily).sort();
      if (keys.length > 60) {
        for (const oldKey of keys.slice(0, keys.length - 60)) {
          delete state.daily[oldKey];
        }
      }

      await atomicWriteJson(VISITS_FILE, state);
    });

  return flushInFlight;
}

export function recordSiteEvent({ type = "pageview", pathname = "/", visitorHash = "" }) {
  if (pendingEvents.length >= MAX_PENDING_EVENTS) {
    return;
  }
  const normalizedPath =
    typeof pathname === "string" && pathname.startsWith("/artikel/") ? "/artikel" : pathname;
  const safePath =
    typeof normalizedPath === "string" && Object.hasOwn(PAGE_LABELS, normalizedPath)
      ? normalizedPath
      : "/";
  pendingEvents.push({
    type: type === "whatsapp" ? "whatsapp" : "pageview",
    pathname: safePath,
    visitorHash: typeof visitorHash === "string" ? visitorHash.slice(0, 16) : "",
    dayKey: getJakartaDateString(0),
  });

  if (!flushTimer) {
    flushTimer = setTimeout(() => {
      flushPendingVisits().catch(() => undefined);
    }, FLUSH_INTERVAL_MS);
    if (typeof flushTimer.unref === "function") flushTimer.unref();
  }
}

export async function getVisitStats() {
  // Flush any buffered events so Ibu immediately sees up-to-date counts
  await flushPendingVisits();

  const state = await readJsonFile(VISITS_FILE, defaultVisitsState());
  const daily = state.daily || {};
  const todayKey = getJakartaDateString(0);
  const todayData = Object.hasOwn(daily, todayKey)
    ? daily[todayKey]
    : { views: 0, waClicks: 0, uniques: [], pages: {} };

  const last7Days = [];
  let last7Views = 0;
  let last7WaClicks = 0;
  const pageTotals = Object.create(null);

  for (let offset = 6; offset >= 0; offset -= 1) {
    const key = getJakartaDateString(offset);
    const entry = Object.hasOwn(daily, key)
      ? daily[key]
      : { views: 0, waClicks: 0, uniques: [], pages: {} };
    const views = Number(entry.views || 0);
    const waClicks = Number(entry.waClicks || 0);
    last7Views += views;
    last7WaClicks += waClicks;
    last7Days.push({
      date: key,
      label: offset === 0 ? "Hari Ini" : formatDayShort(key),
      shortLabel: offset === 0 ? "Hari ini" : DAY_NAMES[new Date(`${key}T00:00:00Z`).getUTCDay()],
      views,
      waClicks,
      unique: Array.isArray(entry.uniques) ? entry.uniques.length : 0,
    });
  }

  for (const entry of Object.values(daily)) {
    const pages = entry?.pages;
    if (!pages || typeof pages !== "object") continue;
    for (const p of Object.keys(pages)) {
      if (!Object.hasOwn(PAGE_LABELS, p)) continue;
      const count = Number(pages[p]);
      if (!Number.isFinite(count) || count <= 0) continue;
      pageTotals[p] = (pageTotals[p] || 0) + count;
    }
  }

  const topPages = Object.keys(pageTotals)
    .map((p) => ({
      path: p,
      label: PAGE_LABELS[p],
      views: pageTotals[p],
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  return {
    todayViews: Number(todayData.views || 0),
    todayUnique: Array.isArray(todayData.uniques) ? todayData.uniques.length : 0,
    todayWaClicks: Number(todayData.waClicks || 0),
    last7Views,
    last7WaClicks,
    totalViews: Number(state.totalViews || 0),
    totalWaClicks: Number(state.totalWaClicks || 0),
    last7Days,
    topPages,
  };
}
