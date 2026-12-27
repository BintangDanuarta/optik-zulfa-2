import { getAllArticles } from "../lib/articles";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://optik-zulfa2.my.id";

export default async function sitemap() {
  const articles = await getAllArticles();
  const paths = ["/", "/artikel", "/jelajah-3d", "/promo-150rb", "/periksa-mata-gratis", "/asuransi-pt", "/kopkar", "/koleksi"];
  return [
    ...paths.map((path) => ({ url: new URL(path, SITE_URL).href })),
    ...articles.map((article) => ({
      url: new URL(`/artikel/${article.slug}`, SITE_URL).href,
      lastModified: article.updatedAt || article.publishedAt,
    })),
  ];
}
