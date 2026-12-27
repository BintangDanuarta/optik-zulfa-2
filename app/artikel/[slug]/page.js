import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import VisitInfo from "../../../components/VisitInfo";
import TrackedLink from "../../../components/TrackedLink";
import ArticleCopyLinkButton from "../../../components/ArticleCopyLinkButton";
import { buildWhatsAppUrl, quickWhatsApp } from "../../../data/store";
import {
  getAllArticles,
  getArticleBySlug,
  getRelatedArticles,
} from "../../../lib/articles";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://optik-zulfa2.my.id";

function renderInlineLinks(text) {
  if (typeof text !== "string" || !text.includes("](")) return text;
  const parts = [];
  const pattern = /\[([^\]]+)\]\((\/(?!\/)[^)\s]*)\)/g;
  let lastIndex = 0;
  let match;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const label = match[1];
    const href = match[2];
    parts.push(
      <Link key={`il-${keyIdx++}`} href={href} className="article-body-link">
        {label}
      </Link>
    );
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: "Artikel Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/artikel/${article.slug}`;
  const ogImage = article.coverImage.startsWith("http")
    ? article.coverImage
    : `${SITE_URL}${article.coverImage}`;

  return {
    title: { absolute: article.seoTitle || article.title },
    description: article.metaDescription || article.excerpt,
    keywords: article.keywords || article.tags,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: article.seoTitle || article.title,
      description: article.metaDescription || article.excerpt,
      type: "article",
      locale: "id_ID",
      url: canonicalPath,
      siteName: "Optik Zulfa 2",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt || article.publishedAt,
      section: article.category,
      tags: article.tags,
      authors: [article.author || "Tim Optik Zulfa 2"],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 800,
          alt: article.coverAlt || article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.seoTitle || article.title,
      description: article.metaDescription || article.excerpt,
      images: [ogImage],
    },
  };
}

export default async function ArticleDetailPage({ params }) {
  const { slug } = await params;
  const allArticles = await getAllArticles();
  const article = allArticles.find((item) => item.slug.toLowerCase() === slug.toLowerCase());

  if (!article) {
    notFound();
  }

  const relatedArticles = getRelatedArticles(article, allArticles, 3);
  const articleUrl = `${SITE_URL}/artikel/${article.slug}`;
  const coverUrl = article.coverImage.startsWith("http")
    ? article.coverImage
    : `${SITE_URL}${article.coverImage}`;

  const whatsappHref = article.cta?.whatsappMessage
    ? buildWhatsAppUrl(article.cta.whatsappMessage)
    : quickWhatsApp.general;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${articleUrl}#article`,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": articleUrl,
        },
        headline: article.title,
        description: article.metaDescription || article.excerpt,
        image: [coverUrl],
        datePublished: article.publishedAt,
        dateModified: article.updatedAt || article.publishedAt,
        inLanguage: "id-ID",
        articleSection: article.category,
        keywords: Array.isArray(article.keywords) ? article.keywords.join(", ") : undefined,
        wordCount: article.wordCount,
        author: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: article.author || "Tim Optik Zulfa 2",
          url: SITE_URL,
        },
        publisher: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: "Optik Zulfa 2",
          url: SITE_URL,
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/images/logo-optik-zulfa-2.png`,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${articleUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Artikel",
            item: `${SITE_URL}/artikel`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: articleUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <a href="#utama" className="skip-link">
        Lewati ke konten utama
      </a>
      <Header />

      <main id="utama" className="article-reader-main">
        <article className="article-reader-shell">
          <header className="article-reader-hero">
            <div className="container article-reader-header-inner">
              <nav className="article-breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Beranda</Link>
                <span aria-hidden="true">/</span>
                <Link href="/artikel">Artikel</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{article.category}</span>
              </nav>

              <div className="article-meta-line">
                <span className="article-cat-label">{article.category}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={article.publishedAt}>{article.formattedDate}</time>
                <span aria-hidden="true">·</span>
                <span>{article.readingMinutes} menit baca</span>
              </div>

              <h1 className="article-reader-h1">{article.title}</h1>
              <p className="article-reader-lead">{article.excerpt}</p>

              <div className="article-author-bar">
                <span>Ditulis oleh {article.author || "Tim Optik Zulfa 2"}</span>
                <ArticleCopyLinkButton url={articleUrl} />
              </div>
            </div>

            <div className="container article-cover-wrap">
              <figure className="article-cover-figure">
                <div className="article-cover-frame">
                  <Image
                    src={article.coverImage}
                    alt={article.coverAlt}
                    fill
                    priority
                    sizes="(max-width: 959px) 94vw, 960px"
                    style={{ objectPosition: article.coverPosition || "center center" }}
                  />
                </div>
                {article.coverAlt && (
                  <figcaption className="article-cover-caption">{article.coverAlt}</figcaption>
                )}
              </figure>
            </div>
          </header>

          <div className="container article-body-layout">
            {Array.isArray(article.sections) && article.sections.length > 0 && (
              <aside className="article-toc-aside" aria-label="Daftar isi artikel">
                <div className="article-toc-card">
                  <p className="article-toc-title">Daftar Isi</p>
                  <ul className="article-toc-list">
                    {article.sections.map((section) => (
                      <li key={section.id}>
                        <a href={`#${section.id}`}>{section.heading}</a>
                      </li>
                    ))}
                    {Array.isArray(article.faq) && article.faq.length > 0 && (
                      <li>
                        <a href="#pertanyaan-terkait">Pertanyaan terkait</a>
                      </li>
                    )}
                  </ul>
                </div>
              </aside>
            )}

            <div className="article-prose">
              {(article.sections || []).map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="article-prose-section"
                  aria-labelledby={`heading-${section.id}`}
                >
                  <h2 id={`heading-${section.id}`}>{section.heading}</h2>

                  {(section.paragraphs || []).map((para, pIdx) => (
                    <p key={pIdx}>{renderInlineLinks(para)}</p>
                  ))}

                  {Array.isArray(section.bullets) && section.bullets.length > 0 && (
                    <ul className="article-bullet-list">
                      {section.bullets.map((bullet, bIdx) => (
                        <li key={bIdx}>{renderInlineLinks(bullet)}</li>
                      ))}
                    </ul>
                  )}

                  {Array.isArray(section.steps) && section.steps.length > 0 && (
                    <ol className="article-step-list">
                      {section.steps.map((step, sIdx) => (
                        <li key={sIdx}>{renderInlineLinks(step)}</li>
                      ))}
                    </ol>
                  )}

                  {section.table && Array.isArray(section.table.headers) && (
                    <div className="article-table-wrap" role="region" aria-label={section.table.caption || section.heading} tabIndex={0}>
                      <table className="article-table">
                        {section.table.caption && <caption>{section.table.caption}</caption>}
                        <thead>
                          <tr>
                            {section.table.headers.map((header) => (
                              <th key={header} scope="col">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(section.table.rows || []).map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {section.callout && (
                    <aside className="article-callout">
                      <strong>{section.callout.title}</strong>
                      <p>{renderInlineLinks(section.callout.body)}</p>
                    </aside>
                  )}
                </section>
              ))}

              {Array.isArray(article.faq) && article.faq.length > 0 && (
                <section
                  id="pertanyaan-terkait"
                  className="article-faq-block"
                  aria-labelledby="heading-pertanyaan-terkait"
                >
                  <h2 id="heading-pertanyaan-terkait">Pertanyaan yang sering ditanyakan</h2>
                  <div className="article-faq-list">
                    {article.faq.map((item) => (
                      <details key={item.question} className="article-faq-item">
                        <summary>{item.question}</summary>
                        <p>{renderInlineLinks(item.answer)}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {Array.isArray(article.tags) && article.tags.length > 0 && (
                <div className="article-tags-row" aria-label="Topik artikel">
                  {article.tags.map((tag) => (
                    <span key={tag} className="article-tag-item">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <section className="article-cta-box" aria-label="Konsultasi Optik Zulfa 2">
                <div className="article-cta-copy">
                  <h2>{article.cta?.heading || "Butuh saran pilihan lensa atau bingkai?"}</h2>
                  <p>
                    {article.cta?.body ||
                      "Kunjungi Optik Zulfa 2 di Jl. KH Mamun Nawawi KM 03, Jalur Cikarang-Cibarusah, Bekasi, atau tanyakan ketersediaan paket mulai Rp150.000."}
                  </p>
                </div>
                <div className="article-cta-actions">
                  <Link
                    href={article.cta?.primaryHref || "/promo-150rb"}
                    className="btn btn-light"
                  >
                    {article.cta?.primaryLabel || "Lihat Paket Mulai Rp150rb"}
                  </Link>
                  <TrackedLink
                    href={whatsappHref}
                    external
                    eventName="whatsapp_click"
                    eventParams={{ intent: `article_${article.slug}` }}
                    className="btn btn-ghost-dark"
                  >
                    {article.cta?.secondaryLabel || "Konsultasi dengan Optisi"}
                  </TrackedLink>
                </div>
              </section>
            </div>
          </div>
        </article>

        {relatedArticles.length > 0 && (
          <section className="article-related-section" aria-labelledby="related-heading">
            <div className="container">
              <div className="articles-head">
                <h2 id="related-heading">Bacaan terkait lainnya.</h2>
                <Link href="/artikel" className="text-link">
                  Lihat semua artikel
                </Link>
              </div>
              <div className="articles-grid" role="list">
                {relatedArticles.map((item) => (
                  <article className="article-card" key={item.slug} role="listitem">
                    <Link href={`/artikel/${item.slug}`} className="article-card-media">
                      <Image
                        src={item.coverImage}
                        alt={item.coverAlt}
                        fill
                        sizes="(max-width: 639px) 94vw, (max-width: 959px) 46vw, 30vw"
                        style={{ objectPosition: item.coverPosition || "center center" }}
                      />
                    </Link>
                    <div className="article-card-body">
                      <div className="article-meta-line">
                        <span className="article-cat-label">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={item.publishedAt}>{item.shortDate}</time>
                      </div>
                      <h3>
                        <Link href={`/artikel/${item.slug}`} className="article-title-link">
                          {item.title}
                        </Link>
                      </h3>
                      <p className="article-card-excerpt">{item.excerpt}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <VisitInfo />
      </main>
      <Footer />
    </>
  );
}
