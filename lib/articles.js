import { readFile } from "node:fs/promises";
import path from "node:path";

const ARTICLES_FILE = path.join(process.cwd(), "data", "articles.json");

const MONTH_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const SHORT_MONTH_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatIndonesianDate(dateStr, { short = false } = {}) {
  if (!dateStr || typeof dateStr !== "string") return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return dateStr;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11) return dateStr;
  const months = short ? SHORT_MONTH_ID : MONTH_ID;
  return `${day} ${months[monthIdx]} ${year}`;
}

export function countArticleWords(article) {
  if (!article) return 0;
  const chunks = [article.title, article.excerpt];
  for (const section of article.sections || []) {
    chunks.push(section.heading);
    if (Array.isArray(section.paragraphs)) chunks.push(...section.paragraphs);
    if (Array.isArray(section.bullets)) chunks.push(...section.bullets);
    if (Array.isArray(section.steps)) chunks.push(...section.steps);
    if (section.callout) {
      chunks.push(section.callout.title, section.callout.body);
    }
    if (section.table) {
      chunks.push(section.table.caption);
      if (Array.isArray(section.table.headers)) chunks.push(...section.table.headers);
      for (const row of section.table.rows || []) {
        if (Array.isArray(row)) chunks.push(...row);
      }
    }
  }
  for (const item of article.faq || []) {
    chunks.push(item.question, item.answer);
  }
  return chunks
    .filter((v) => typeof v === "string" && v.trim().length > 0)
    .join(" ")
    .replace(/\[([^\]]+)\]\(\/[^)\s]*\)/g, "$1")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function estimateReadingMinutes(article) {
  const words = countArticleWords(article);
  return Math.max(2, Math.ceil(words / 210));
}

function enrichArticle(raw) {
  const wordCount = countArticleWords(raw);
  const readingMinutes = Math.max(2, Math.ceil(wordCount / 210));
  return {
    ...raw,
    wordCount,
    readingMinutes,
    formattedDate: formatIndonesianDate(raw.publishedAt),
    shortDate: formatIndonesianDate(raw.publishedAt, { short: true }),
  };
}

export async function getAllArticles() {
  try {
    const content = await readFile(ARTICLES_FILE, "utf8");
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.slug === "string" && item.slug.trim())
      .map(enrichArticle)
      .sort((a, b) => {
        const da = String(a.publishedAt || "");
        const db = String(b.publishedAt || "");
        if (da !== db) return db.localeCompare(da);
        return String(a.title || "").localeCompare(String(b.title || ""));
      });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

export async function getArticleBySlug(slug) {
  if (!slug || typeof slug !== "string") return null;
  const cleanSlug = slug.trim().toLowerCase();
  const all = await getAllArticles();
  return all.find((item) => item.slug.toLowerCase() === cleanSlug) || null;
}

export function getArticleCategories(articles) {
  const seen = new Set();
  const list = ["Semua"];
  for (const item of articles || []) {
    if (item.category && !seen.has(item.category)) {
      seen.add(item.category);
      list.push(item.category);
    }
  }
  return list;
}

export function getRelatedArticles(currentArticle, allArticles, limit = 3) {
  if (!currentArticle || !Array.isArray(allArticles)) return [];
  const candidates = allArticles.filter((item) => item.slug !== currentArticle.slug);
  const currentTags = new Set((currentArticle.tags || []).map((t) => t.toLowerCase()));

  return candidates
    .map((item) => {
      let score = 0;
      if (item.category === currentArticle.category) score += 3;
      for (const tag of item.tags || []) {
        if (currentTags.has(tag.toLowerCase())) score += 2;
      }
      return { item, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return String(b.item.publishedAt || "").localeCompare(String(a.item.publishedAt || ""));
    })
    .slice(0, limit)
    .map((entry) => entry.item);
}
