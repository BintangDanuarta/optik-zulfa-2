import { pageMetadata } from "../../lib/metadata";
import Image from "next/image";
import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FAQ from "../../components/FAQ";
import VisitInfo from "../../components/VisitInfo";
import TrackedLink from "../../components/TrackedLink";
import { lensUpgrades, quickWhatsApp, storeInfo } from "../../data/store";
import { getFaqs } from "../../lib/site-store";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata(
  "/promo-150rb",
  "Paket Kacamata Mulai Rp150.000",
  "Dapatkan bingkai dan lensa standar mulai Rp150.000 termasuk periksa mata gratis di jalur Cikarang–Cibarusah. Bandingkan pilihan lensa dan harga paket.",
  "/images/store/hero-etalase.webp"
);

export default async function Promo150Page() {
  const faqList = await getFaqs();
  return (
    <>
      <a href="#utama" className="skip-link">
        Lewati ke konten utama
      </a>
      <Header />
      <main id="utama">
        <section className="subpage-hero" aria-labelledby="promo-hero-heading">
          <div className="container subpage-hero-grid">
            <div style={{ display: "grid", gap: 18 }}>
              <h1 id="promo-hero-heading">Frame &amp; lensa mulai Rp150.000.</h1>
              <p style={{ color: "#4b5563", fontSize: "1.0625rem", maxWidth: "48ch" }}>
                <Link href="/periksa-mata-gratis" className="text-link">Periksa mata gratis</Link>{" "}
                langsung di Optik Zulfa 2, pilih bingkai dari etalase utama,
                atau tingkatkan ke lensa Blueray, Photocromic, dan Bluecromic sesuai kebutuhan.
              </p>
              <div className="hero-actions">
                <TrackedLink
                  href={quickWhatsApp.promo150}
                  external
                  eventName="whatsapp_click"
                  eventParams={{ intent: "ads_promo_150_hero" }}
                  className="btn btn-primary"
                >
                  Tanya Paket 150rb
                </TrackedLink>
                <TrackedLink
                  href={storeInfo.mapsUrl}
                  external
                  eventName="maps_click"
                  eventParams={{ intent: "ads_promo_150_maps" }}
                  className="btn btn-secondary"
                >
                  Petunjuk Arah
                </TrackedLink>
              </div>
            </div>

            <div className="subpage-photo">
              <Image
                src="/images/store/etalase-utama.webp"
                alt="Etalase utama Optik Zulfa 2 berisi pilihan bingkai mulai Rp150.000"
                width={1200}
                height={675}
                priority
                sizes="(max-width: 959px) 94vw, 45vw"
              />
            </div>
          </div>
        </section>

        <section className="ads-band alt" aria-labelledby="promo-lens-heading">
          <div className="container">
            <div className="section-intro">
              <h2 id="promo-lens-heading">Opsi upgrade lensa.</h2>
              <p>
                Paket Rp150.000 mencakup bingkai pilihan dan lensa standar bening. Untuk perlindungan
                tambahan, harga menyesuaikan jenis lapisan lensa dan resep Anda (kisaran{" "}
                {storeInfo.priceRange}).
              </p>
            </div>

            <div className="upgrade-table">
              {lensUpgrades.map((lens) => (
                <div className="upgrade-row upgrade-row-visual" key={lens.id}>
                  {lens.image && (
                    <div className="upgrade-lens-thumb">
                      <Image
                        src={lens.image}
                        alt={`Tampilan fisik lensa ${lens.name}`}
                        width={160}
                        height={120}
                        sizes="112px"
                      />
                    </div>
                  )}
                  <div className="upgrade-row-copy">
                    <div className="upgrade-row-head">
                      <h3>{lens.name}</h3>
                      <span className="upgrade-tag">{lens.subtitle}</span>
                    </div>
                    <p>{lens.summary}</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 24, display: "flex", flexWrap: "wrap", gap: 12 }}>
              <TrackedLink
                href={quickWhatsApp.promo150}
                external
                eventName="whatsapp_click"
                eventParams={{ intent: "ads_promo_150_upgrade" }}
                className="btn btn-primary"
              >
                Tanya Harga Upgrade
              </TrackedLink>
              <Link href="/#tes-mata" className="btn btn-secondary">
                Coba Tes Mata Online
              </Link>
            </div>
          </div>
        </section>

        <FAQ items={faqList} />
        <VisitInfo />
      </main>
      <Footer />
    </>
  );
}
