import Header from "../components/Header";
import Hero from "../components/Hero";
import BentoHighlights from "../components/BentoHighlights";
import StoreTour3D from "../components/StoreTour3D";
import VisionScreening from "../components/VisionScreening";
import InsuranceSection from "../components/InsuranceSection";
import TestimonialsSection from "../components/TestimonialsSection";
import CatalogData from "../components/CatalogData";
import ArticlesSection from "../components/ArticlesSection";
import FAQ from "../components/FAQ";
import VisitInfo from "../components/VisitInfo";
import Footer from "../components/Footer";
import { getAllArticles } from "../lib/articles";
import { getFaqs, getTestimonials } from "../lib/site-store";
import { pageMetadata } from "../lib/metadata";
import { faqs } from "../data/store";

export const metadata = pageMetadata(
  "/",
  "Optik Zulfa 2 Serang Baru, Bekasi | Kacamata Mulai Rp150rb",
  "Periksa mata gratis di Optik Zulfa 2, Serang Baru, Bekasi. Pilih paket bingkai dan lensa mulai Rp150.000 atau siapkan dokumen reimburse asuransi kantor."
);

export const dynamic = "force-dynamic";

export default async function Home() {
  const [testimonials, faqList, articles] = await Promise.all([
    getTestimonials(),
    getFaqs(),
    getAllArticles(),
  ]);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: (faqList.length ? faqList : faqs).map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }}
      />
      <a href="#utama" className="skip-link">
        Lewati ke konten utama
      </a>
      <Header />
      <main id="utama">
        <Hero />
        <BentoHighlights />
        <StoreTour3D />
        <VisionScreening />
        <InsuranceSection />
        <TestimonialsSection items={testimonials} />
        <CatalogData />
        <ArticlesSection articles={articles} />
        <FAQ items={faqList} />
        <VisitInfo />
      </main>
      <Footer />
    </>
  );
}
