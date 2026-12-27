import { pageMetadata } from "../../lib/metadata";
import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import CatalogData from "../../components/CatalogData";
import VisitInfo from "../../components/VisitInfo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata(
  "/koleksi",
  "Koleksi Bingkai dan Paket Lensa",
  "Telusuri koleksi bingkai dan paket lensa Rp150.000 hingga Rp500.000 di Optik Zulfa 2, Serang Baru, Bekasi.",
  "/images/store/etalase-utama.webp"
);

export default function CollectionPage() {
  return (
    <>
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
            <h1>Bingkai harian &amp; lensa kerja.</h1>
            <p style={{ color: "#4b5563", maxWidth: "52ch" }}>
              Saring berdasarkan kategori atau cari bentuk bingkai, lalu klik kartu untuk melihat
              detail dan mengecek ketersediaan.
            </p>
          </div>
        </div>
        <CatalogData fullPage />
        <VisitInfo />
      </main>
      <Footer />
    </>
  );
}
