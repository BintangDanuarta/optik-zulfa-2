import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ArticlesDirectory from "../../components/ArticlesDirectory";
import VisitInfo from "../../components/VisitInfo";
import { getAllArticles, getArticleCategories } from "../../lib/articles";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://optik-zulfa2.my.id";

export const metadata = {
  title: "Artikel & Panduan Kacamata, Lensa, dan Reimburse",
  description:
    "Kumpulan artikel edukasi kesehatan mata, perbandingan lensa Blueray, Photocromic, Bluecromic, tips bingkai nyaman, dan panduan reimburse kacamata kantor dari Optik Zulfa 2.",
  alternates: {
    canonical: "/artikel",
  },
  openGraph: {
    title: "Artikel & Panduan Kacamata | Optik Zulfa 2 Bekasi",
    description:
      "Baca panduan lengkap memilih lensa, merawat kesehatan mata harian, dan menyiapkan berkas reimburse asuransi perusahaan.",
    type: "website",
    locale: "id_ID",
    url: "/artikel",
    siteName: "Optik Zulfa 2",
    images: [
      {
        url: "/images/articles/optometry-trial-minimal.jpg",
        width: 1200,
        height: 800,
        alt: "Artikel edukasi kesehatan mata dan panduan lensa Optik Zulfa 2",
      },
    ],
  },
};

export default async function ArtikelIndexPage() {
  const articles = await getAllArticles();
  const categories = getArticleCategories(articles);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${SITE_URL}/artikel#blog`,
        name: "Artikel Optik Zulfa 2",
        description:
          "Panduan praktis kesehatan mata, pemilihan lensa, tips bingkai kacamata, dan prosedur reimburse asuransi kantor.",
        url: `${SITE_URL}/artikel`,
        inLanguage: "id-ID",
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
        blogPost: articles.slice(0, 12).map((article) => ({
          "@type": "BlogPosting",
          headline: article.title,
          url: `${SITE_URL}/artikel/${article.slug}`,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt || article.publishedAt,
          image: `${SITE_URL}${article.coverImage}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/artikel#breadcrumb`,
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
      <main id="utama">
        <div className="subpage-hero">
          <div className="container" style={{ display: "grid", gap: 14 }}>
            <div>
              <Link className="text-link" href="/">
                Kembali ke beranda
              </Link>
            </div>
            <h1>Artikel &amp; panduan kacamata.</h1>
            <p style={{ color: "#4b5563", maxWidth: "56ch" }}>
              Pembahasan lengkap seputar pemilihan lensa, kenyamanan bingkai kerja, kesehatan mata
              harian, dan alur klaim reimburse asuransi perusahaan.
            </p>
          </div>
        </div>

        <ArticlesDirectory articles={articles} categories={categories} />
        <VisitInfo />
      </main>
      <Footer />
    </>
  );
}
