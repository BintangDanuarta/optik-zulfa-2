import { pageMetadata } from "../../lib/metadata";
import Image from "next/image";
import Link from "next/link";
import Header from "../../components/Header";
import InsuranceSection from "../../components/InsuranceSection";
import FAQ from "../../components/FAQ";
import VisitInfo from "../../components/VisitInfo";
import Footer from "../../components/Footer";
import TrackedLink from "../../components/TrackedLink";
import { quickWhatsApp, storeInfo } from "../../data/store";
import { getFaqs } from "../../lib/site-store";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata(
  "/asuransi-pt",
  "Reimburse Kacamata Asuransi Perusahaan",
  "Siapkan klaim kacamata kantor di Serang Baru, Bekasi. Bawa resep dokter atau periksa mata di toko untuk mendapatkan catatan ukuran dan kuitansi resmi.",
  "/images/store/etalase-samping.webp"
);

export default async function AsuransiPtPage() {
  const faqList = await getFaqs();
  return (
    <>
      <a href="#utama" className="skip-link">
        Lewati ke konten utama
      </a>
      <Header />
      <main id="utama">
        <section className="subpage-hero" aria-labelledby="pt-hero-heading">
          <div className="container subpage-hero-grid">
            <div style={{ display: "grid", gap: 18 }}>
              <h1 id="pt-hero-heading">Dokumen lengkap untuk reimburse perusahaan.</h1>
              <p style={{ color: "#4b5563", fontSize: "1.0625rem", maxWidth: "48ch" }}>
                Gunakan plafon kacamata kantor dengan nyaman. Kami menerima pembuatan kacamata
                berdasarkan resep dokter mata maupun pemeriksaan gratis di toko, lengkap dengan
                kwitansi resmi berstempel.
              </p>
              <div className="hero-actions">
                <TrackedLink
                  href={quickWhatsApp.asuransiPt}
                  external
                  eventName="whatsapp_click"
                  eventParams={{ intent: "ads_asuransi_pt_hero" }}
                  className="btn btn-primary"
                >
                  Konsultasi Reimburse
                </TrackedLink>
                <TrackedLink
                  href={storeInfo.mapsUrl}
                  external
                  eventName="maps_click"
                  eventParams={{ intent: "ads_asuransi_pt_maps" }}
                  className="btn btn-secondary"
                >
                  Petunjuk Arah
                </TrackedLink>
                <Link href="/jelajah-3d" className="text-link">
                  Lihat Ruang 3D
                </Link>
              </div>
            </div>

            <div className="subpage-photo">
              <Image
                src="/images/store/interior-wide.webp"
                alt="Ruang pelayanan dan meja periksa Optik Zulfa 2"
                width={1600}
                height={587}
                priority
                sizes="(max-width: 959px) 94vw, 45vw"
              />
            </div>
          </div>
        </section>

        <InsuranceSection showPageLink={false} />
        <FAQ items={faqList} />
        <VisitInfo />
      </main>
      <Footer />
    </>
  );
}
