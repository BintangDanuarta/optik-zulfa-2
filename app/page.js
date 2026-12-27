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

export const dynamic = "force-dynamic";

export default async function Home() {
  const [testimonials, faqList, articles] = await Promise.all([
    getTestimonials(),
    getFaqs(),
    getAllArticles(),
  ]);

  return (
    <>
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
