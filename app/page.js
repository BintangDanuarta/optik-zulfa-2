import Header from "../components/Header";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import ChoosingGuide from "../components/ChoosingGuide";
import PromoBanner from "../components/PromoBanner";
import CatalogData from "../components/CatalogData";
import EyewearBrands from "../components/EyewearBrands";
import FAQ from "../components/FAQ";
import VisitInfo from "../components/VisitInfo";

export default function Home() {
  return (
    <>
      <a href="#utama" className="skip-link">Lewati ke konten utama</a>
      <Header />
      <main id="utama">
        <Hero />
        <PromoBanner />
        <ChoosingGuide />
        <EyewearBrands />
        <CatalogData />
        <FAQ />
        <VisitInfo />
      </main>
      <Footer />
    </>
  );
}