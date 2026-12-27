"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useMemo, useState } from "react";

export default function ArticlesDirectory({ articles = [], categories = ["Semua"] }) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return articles.filter((item) => {
      if (selectedCategory !== "Semua" && item.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        item.title,
        item.excerpt,
        item.category,
        ...(item.tags || []),
        ...(item.keywords || []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [articles, selectedCategory, normalizedQuery]);

  const showLeadSplit = selectedCategory === "Semua" && !normalizedQuery && filtered.length > 0;
  const leadArticle = showLeadSplit ? filtered[0] : null;
  const gridArticles = showLeadSplit ? filtered.slice(1) : filtered;

  function resetFilters() {
    setSelectedCategory("Semua");
    setQuery("");
  }

  return (
    <section className="articles-dir-section" aria-label="Daftar artikel Optik Zulfa 2">
      <div className="container">
        <div className="articles-toolbar">
          <div className="articles-cat-scroll" role="tablist" aria-label="Filter kategori artikel">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={active ? "choice-btn active" : "choice-btn"}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {active && (
                    <motion.span
                      layoutId="article-cat-pill"
                      className="choice-pill-bg"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="choice-label">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="articles-search-wrap">
            <label htmlFor="artikel-search" className="sr-only">
              Cari artikel berdasarkan topik, lensa, atau keluhan mata
            </label>
            <input
              id="artikel-search"
              type="search"
              className="articles-search-input"
              placeholder="Cari topik, misal: Bluecromic, silinder, reimburse..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className="articles-search-clear"
                onClick={() => setQuery("")}
                aria-label="Hapus kata pencarian"
              >
                Hapus
              </button>
            )}
          </div>
        </div>

        <p className="articles-count-meta" aria-live="polite">
          Menampilkan {filtered.length} dari {articles.length} artikel
          {selectedCategory !== "Semua" ? ` di kategori ${selectedCategory}` : ""}
          {normalizedQuery ? ` untuk "${query.trim()}"` : ""}.
        </p>

        {filtered.length === 0 ? (
          <div className="articles-empty-card">
            <h2>Artikel tidak ditemukan.</h2>
            <p>
              Belum ada artikel yang cocok dengan kata kunci atau kategori yang dipilih. Coba kata
              kunci lain atau tampilkan semua topik.
            </p>
            <div>
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                Tampilkan Semua Artikel
              </button>
            </div>
          </div>
        ) : (
          <>
            {leadArticle && (
              <article className="article-lead-card articles-dir-lead">
                <Link href={`/artikel/${leadArticle.slug}`} className="article-lead-media">
                  <Image
                    src={leadArticle.coverImage}
                    alt={leadArticle.coverAlt}
                    fill
                    priority
                    sizes="(max-width: 959px) 94vw, 54vw"
                    style={{ objectPosition: leadArticle.coverPosition || "center center" }}
                  />
                </Link>

                <div className="article-lead-body">
                  <div className="article-meta-line">
                    <span className="article-cat-label">{leadArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={leadArticle.publishedAt}>{leadArticle.formattedDate}</time>
                    <span aria-hidden="true">·</span>
                    <span>{leadArticle.readingMinutes} menit baca</span>
                  </div>

                  <h2>
                    <Link href={`/artikel/${leadArticle.slug}`} className="article-title-link">
                      {leadArticle.title}
                    </Link>
                  </h2>

                  <p className="article-lead-excerpt">{leadArticle.excerpt}</p>

                  <div className="article-lead-foot">
                    <Link href={`/artikel/${leadArticle.slug}`} className="btn btn-primary">
                      Baca Artikel Terbaru
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {gridArticles.length > 0 && (
              <div className="articles-grid" role="list">
                {gridArticles.map((article) => (
                  <article className="article-card" key={article.slug} role="listitem">
                    <Link href={`/artikel/${article.slug}`} className="article-card-media">
                      <Image
                        src={article.coverImage}
                        alt={article.coverAlt}
                        fill
                        sizes="(max-width: 639px) 94vw, (max-width: 959px) 46vw, 30vw"
                        style={{ objectPosition: article.coverPosition || "center center" }}
                      />
                    </Link>

                    <div className="article-card-body">
                      <div className="article-meta-line">
                        <span className="article-cat-label">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={article.publishedAt}>{article.shortDate}</time>
                      </div>

                      <h3>
                        <Link href={`/artikel/${article.slug}`} className="article-title-link">
                          {article.title}
                        </Link>
                      </h3>

                      <p className="article-card-excerpt">{article.excerpt}</p>

                      <div className="article-card-foot">
                        <span className="article-read-time">
                          {article.readingMinutes} menit baca
                        </span>
                        <Link href={`/artikel/${article.slug}`} className="article-inline-link">
                          Baca artikel
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
