#!/usr/bin/env node
import { access, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_PATH = path.join(ROOT, "data", "articles.json");

const FORBIDDEN_PATTERNS = [
  { regex: /\u2014/, label: "Em dash (—) terlarang oleh CONTENT_RULES & antislop R-02" },
  { regex: /berstempel\s+hrd/i, label: 'Frasa "berstempel HRD" terlarang (gunakan "kwitansi resmi optik")' },
  { regex: /\bsukasari\b/i, label: 'Kata "Sukasari" tidak boleh dipakai di copy artikel (CONTENT_RULES)' },
];

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const raw = await readFile(ARTICLES_PATH, "utf8");
  const articles = JSON.parse(raw);

  if (!Array.isArray(articles) || articles.length === 0) {
    throw new Error("data/articles.json harus berupa array non-kosong.");
  }

  const errors = [];
  const slugs = new Set();
  const draftIds = new Set();

  for (let i = 0; i < articles.length; i += 1) {
    const a = articles[i];
    const tag = `articles[${i}] (${a.slug || "tanpa-slug"})`;

    if (!a.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug)) {
      errors.push(`${tag}: slug harus lowercase kebab-case.`);
    } else if (slugs.has(a.slug)) {
      errors.push(`${tag}: slug duplikat.`);
    } else {
      slugs.add(a.slug);
    }

    if (a.sourceDraftId) {
      if (draftIds.has(a.sourceDraftId)) {
        errors.push(`${tag}: sourceDraftId "${a.sourceDraftId}" duplikat.`);
      }
      draftIds.add(a.sourceDraftId);
    }

    for (const field of ["title", "excerpt", "metaDescription", "category", "publishedAt", "coverImage", "coverAlt"]) {
      if (!a[field] || typeof a[field] !== "string" || !a[field].trim()) {
        errors.push(`${tag}: field wajib "${field}" kosong.`);
      }
    }

    if (a.publishedAt && !/^\d{4}-\d{2}-\d{2}$/.test(a.publishedAt)) {
      errors.push(`${tag}: publishedAt harus format YYYY-MM-DD.`);
    }

    if (a.metaDescription && (a.metaDescription.length < 90 || a.metaDescription.length > 175)) {
      errors.push(`${tag}: panjang metaDescription (${a.metaDescription.length} karakter) idealnya 90-175 karakter.`);
    }

    if (a.coverImage && a.coverImage.startsWith("/")) {
      const publicFile = path.join(ROOT, "public", a.coverImage.slice(1));
      if (!(await fileExists(publicFile))) {
        errors.push(`${tag}: file gambar sampul tidak ditemukan di ${publicFile}.`);
      }
    }

    if (!Array.isArray(a.sections) || a.sections.length < 3) {
      errors.push(`${tag}: minimal memiliki 3 section konten agar bernilai SEO mendalam.`);
    } else {
      const secIds = new Set();
      for (const sec of a.sections) {
        if (!sec.id || !sec.heading) {
          errors.push(`${tag}: setiap section wajib memiliki id dan heading.`);
        } else if (secIds.has(sec.id)) {
          errors.push(`${tag}: section id "${sec.id}" duplikat.`);
        } else {
          secIds.add(sec.id);
        }
      }
    }

    const serialized = JSON.stringify(a);
    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(serialized)) {
        errors.push(`${tag}: ${rule.label}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error("Validasi artikel gagal:\n" + errors.map((e) => `- ${e}`).join("\n"));
    process.exit(1);
  }

  console.log(`OK: ${articles.length} artikel valid (SEO, gambar sampul, dan aturan copy terpenuhi).`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
