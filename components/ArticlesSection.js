import Image from "next/image";
import Link from "next/link";
import { ParallaxPhoto, Reveal } from "./MotionPrimitives";

export default function ArticlesSection({ articles = [] }) {
  if (!Array.isArray(articles) || articles.length === 0) {
    return (
      <section id="artikel" className="articles-section" aria-labelledby="articles-heading">
        <div className="container">
          <div className="articles-head">
            <div className="section-head" style={{ marginBottom: 0 }}>
              <h2 id="articles-heading">Panduan mata, lensa, dan reimburse.</h2>
              <p>Artikel terbaru sedang disiapkan oleh tim Optik Zulfa 2.</p>
            </div>
          </div>
          <div className="articles-empty-card">
            <p>Belum ada artikel yang ditayangkan. Kembali lagi segera untuk panduan terbaru.</p>
          </div>
        </div>
      </section>
    );
  }

  const featured = articles.find((item) => item.featured) || articles[0];
  const rest = articles.filter((item) => item.slug !== featured.slug);
  const gridItems = rest.slice(0, 3);
  const archiveRows = rest.slice(3, 7);

  return (
    <section id="artikel" className="articles-section" aria-labelledby="articles-heading">
      <div className="container">
        <Reveal className="articles-head">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2 id="articles-heading">Panduan mata, lensa, dan reimburse.</h2>
            <p>
              Bacaan praktis seputar pemilihan lensa Blueray hingga Bluecromic, kesehatan mata
              harian, serta tips klaim kacamata kantor.
            </p>
          </div>
          <Link href="/artikel" className="btn btn-secondary">
            Lihat Semua Artikel ({articles.length})
          </Link>
        </Reveal>

        <Reveal delay={0.05}>
          <article className="article-lead-card">
            <Link href={`/artikel/${featured.slug}`} className="article-lead-media">
              <ParallaxPhoto>
                <Image
                  src={featured.coverImage}
                  alt={featured.coverAlt}
                  fill
                  sizes="(max-width: 959px) 94vw, 54vw"
                  style={{ objectPosition: featured.coverPosition || "center center" }}
                />
              </ParallaxPhoto>
            </Link>

            <div className="article-lead-body">
              <div className="article-meta-line">
                <span className="article-cat-label">{featured.category}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={featured.publishedAt}>{featured.formattedDate}</time>
                <span aria-hidden="true">·</span>
                <span>{featured.readingMinutes} menit baca</span>
              </div>

              <h3>
                <Link href={`/artikel/${featured.slug}`} className="article-title-link">
                  {featured.title}
                </Link>
              </h3>

              <p className="article-lead-excerpt">{featured.excerpt}</p>

              <div className="article-lead-foot">
                <Link href={`/artikel/${featured.slug}`} className="text-link">
                  Baca panduan lengkap
                </Link>
              </div>
            </div>
          </article>
        </Reveal>

        {gridItems.length > 0 && (
          <div className="articles-grid" role="list" aria-label="Artikel terbaru lainnya">
            {gridItems.map((article, idx) => (
              <Reveal key={article.slug} delay={0.08 + idx * 0.05} className="article-card-wrap">
                <article className="article-card" role="listitem">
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
                      <span className="article-read-time">{article.readingMinutes} menit baca</span>
                      <Link href={`/artikel/${article.slug}`} className="article-inline-link">
                        Baca artikel
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        {archiveRows.length > 0 && (
          <div className="articles-quick-list" aria-label="Arsip artikel terbaru">
            <div className="articles-quick-head">
              <h3>Artikel lainnya</h3>
              <Link href="/artikel" className="text-link">
                Jelajahi semua topik
              </Link>
            </div>
            <ul className="articles-row-list">
              {archiveRows.map((article) => (
                <li key={article.slug} className="articles-row-item">
                  <Link href={`/artikel/${article.slug}`} className="articles-row-link">
                    <time dateTime={article.publishedAt} className="articles-row-date">
                      {article.shortDate}
                    </time>
                    <span className="articles-row-title">{article.title}</span>
                    <span className="articles-row-cat">{article.category}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
