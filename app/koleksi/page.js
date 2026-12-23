import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import CatalogData from "../../components/CatalogData";
import VisitInfo from "../../components/VisitInfo";

export const metadata = {
  title: "Koleksi Kacamata | Optik Zulfa 2",
  description: "Telusuri koleksi kacamata optik, kacamata hitam, dan lensa Optik Zulfa 2.",
};

export default function CollectionPage() {
  return (
    <>
      <a href="#utama" className="skip-link">Lewati ke konten utama</a>
      <Header />
      <main id="utama">
        <div className="section collection-intro">
          <Link className="text-link" href="/">Kembali ke beranda</Link>
          <p className="eyebrow">KOLEKSI</p>
          <h1>Mulai dari<br /><em>bentuk yang Anda suka.</em></h1>
          <p>Telusuri koleksi kacamata berdasarkan nama, bentuk, atau kategori.</p>
        </div>
        <CatalogData fullPage />
        <VisitInfo />
      </main>
      <Footer />
    </>
  );
}