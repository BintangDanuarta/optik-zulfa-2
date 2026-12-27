import Image from "next/image";
import Link from "next/link";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import TrackedLink from "../../components/TrackedLink";
import VisitInfo from "../../components/VisitInfo";
import { quickWhatsApp, storeInfo } from "../../data/store";
import { pageMetadata } from "../../lib/metadata";

export const metadata = pageMetadata(
  "/periksa-mata-gratis",
  "Periksa Mata Gratis Dekat Cikarang",
  "Cek ukuran minus, plus, dan silinder gratis di Optik Zulfa 2, jalur Cikarang–Cibarusah. Buka setiap hari pukul 09.00–21.00 WIB. Atur jadwal via WhatsApp.",
  "/images/store/interior-wide.webp"
);

export default function PeriksaMataGratisPage() {
  return (
    <>
      <a href="#utama" className="skip-link">Lewati ke konten utama</a>
      <Header />
      <main id="utama">
        <section className="subpage-hero" aria-labelledby="periksa-mata-heading">
          <div className="container subpage-hero-grid">
            <div className="eye-exam-copy">
              <h1 id="periksa-mata-heading">Periksa mata gratis dekat Cikarang</h1>
              <p>
                Cek ukuran minus, plus, dan silinder langsung di Optik Zulfa 2, di jalur
                Cikarang–Cibarusah. Datang setiap hari pukul 09.00–21.00 WIB atau hubungi
                toko untuk mengatur jadwal.
              </p>
              <div className="hero-actions">
                <TrackedLink
                  href={quickWhatsApp.periksaGratis}
                  external
                  eventName="whatsapp_click"
                  eventParams={{ intent: "periksa_mata_gratis" }}
                  className="btn btn-primary"
                >
                  Atur Jadwal via WhatsApp
                </TrackedLink>
                <TrackedLink
                  href={storeInfo.mapsUrl}
                  external
                  eventName="maps_click"
                  eventParams={{ intent: "periksa_mata_gratis" }}
                  className="btn btn-secondary"
                >
                  Petunjuk Arah
                </TrackedLink>
              </div>
            </div>
            <div className="subpage-photo">
              <Image
                src="/images/store/interior-wide.webp"
                alt="Ruang pelayanan Optik Zulfa 2 di jalur Cikarang–Cibarusah"
                fill
                sizes="(max-width: 959px) 94vw, 45vw"
                preload
              />
            </div>
          </div>
        </section>

        <section className="ads-band alt" aria-labelledby="alur-periksa-heading">
          <div className="container eye-exam-grid">
            <div className="eye-exam-copy">
              <h2 id="alur-periksa-heading">Saat periksa di toko</h2>
              <ol className="step-list">
                <li>Ceritakan kebutuhan sehari-hari, seperti membaca, bekerja di depan layar, atau melihat jarak jauh.</li>
                <li>Tim toko mengecek ukuran kacamata dan membantu Anda mencoba ukuran lensa yang sesuai.</li>
                <li>Jika ingin membuat kacamata, coba bingkai dan tanyakan harga lensa berdasarkan hasil pemeriksaan.</li>
              </ol>
              <p>Jika sudah punya resep dokter mata atau kacamata lama, bawa saat berkunjung.</p>
            </div>
            <div className="insurance-steps-box">
              <h3>Biaya dan pilihan kacamata</h3>
              <p>
                Pemeriksaan ukuran kacamata di toko gratis. Paket bingkai dan lensa standar
                mulai Rp150.000, dengan harga akhir mengikuti pilihan bingkai dan lensa.
              </p>
              <div className="hero-actions">
                <Link href="/promo-150rb" className="text-link">Lihat rincian paket</Link>
                <Link href="/asuransi-pt" className="text-link">Dokumen reimburse kantor</Link>
              </div>
            </div>
          </div>
        </section>
        <VisitInfo />
      </main>
      <Footer />
    </>
  );
}
