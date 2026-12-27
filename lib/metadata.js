export function pageMetadata(path, title, description, image = "/images/store/hero-etalase.webp") {
  const socialTitle = path === "/" ? title : `${title} | Optik Zulfa 2 Bekasi`;
  const social = { title: socialTitle, description, images: [image] };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...social,
      type: "website",
      locale: "id_ID",
      siteName: "Optik Zulfa 2",
      url: path,
    },
    twitter: { ...social, card: "summary_large_image" },
  };
}
