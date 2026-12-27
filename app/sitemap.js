import { getAllArticles } from "../lib/articles";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://optik-zulfa2.my.id";

export default async function sitemap() {
  const now = new Date();
  const articles = await getAllArticles();

  const staticRoutes = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/artikel`,
      lastModified: articles[0]?.updatedAt
        ? new Date(articles[0].updatedAt)
        : now,
      changeFrequency: "daily",
      priority: 0.92,
    },
    {
      url: `${SITE_URL}/jelajah-3d`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/promo-150rb`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/asuransi-pt`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/kopkar`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/koleksi`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
  ];

  const articleRoutes = articles.map((article) => ({
    url: `${SITE_URL}/artikel/${article.slug}`,
    lastModified: new Date(article.updatedAt || article.publishedAt || now),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...articleRoutes];
}
