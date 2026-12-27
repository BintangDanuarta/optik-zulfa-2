import Image from "next/image";
import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FAQ from "../../components/FAQ";
import VisitInfo from "../../components/VisitInfo";
import TrackedLink from "../../components/TrackedLink";
import { lensUpgrades, quickWhatsApp } from "../../data/store";
import { getFaqs } from "../../lib/site-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Penawaran Kerja Sama Koperasi Karyawan (Kopkar)",
  description:
    "Penawaran awal Optik Zulfa 2 untuk Pengurus Koperasi Karyawan (Kopkar) di Bekasi dan Cikarang: layanan pemeriksaan mata, kunjungan bazaar, rujukan anggota ke toko, dan daftar harga khusus (nett) yang terbuka menyesuaikan ketentuan Koperasi.",
};

const PROPOSAL_PDF_URL = "/downloads/Proposal-Kerjasama-Kopkar-Optik-Zulfa-2.pdf";

export default async function KopkarPage() {
  const faqList = await getFaqs();

  return (
    <>
      <a href="#utama" className="skip-link">
        Lewati ke konten utama
      </a>
      <Header />
      <main id="utama">
        <section className="subpage-hero" aria-labelledby="kopkar-hero-heading">
          <div className="container subpage-hero-grid">
            <div style={{ display: "grid", gap: 18 }}>
              <h1 id="kopkar-hero-heading">Penawaran kerja sama untuk Koperasi Karyawan.</h1>
              <p style={{ color: "#4b5563", fontSize: "1.0625rem", maxWidth: "50ch" }}>
                Kami dari Optik Zulfa 2 (melayani sejak 2015 di Serang Baru, Bekasi) mengajukan
                kesediaan untuk menjadi mitra penyedia kacamata dan pemeriksaan mata bagi anggota
                Koperasi, dengan mekanisme yang terbuka mengikuti ketentuan di tempat Bapak/Ibu.
              </p>
              <div className="hero-actions">
                <a
                  href={PROPOSAL_PDF_URL}
                  download="Proposal-Kerjasama-Kopkar-Optik-Zulfa-2.pdf"
                  className="btn btn-primary"
                >
                  Unduh Proposal PDF (5 Halaman)
                </a>
                <TrackedLink
                  href={quickWhatsApp.kopkar}
                  external
                  eventName="whatsapp_click"
                  eventParams={{ intent: "kopkar_hero_wa" }}
                  className="btn btn-secondary"
                >
                  Hubungi via WhatsApp
                </TrackedLink>
                <Link href="/jelajah-3d" className="text-link">
                  Lihat Ruang 3D Toko
                </Link>
              </div>
            </div>

            <div className="subpage-photo">
              <Image
                src="/images/store/hero-etalase.webp"
                alt="Etalase bingkai kacamata Optik Zulfa 2"
                width={1370}
                height={800}
                priority
                sizes="(max-width: 959px) 94vw, 45vw"
              />
            </div>
          </div>
        </section>

        <section className="ads-band alt" aria-labelledby="kopkar-intro-heading">
          <div className="container kopkar-editorial">
            <div className="kopkar-fact-strip">
              <div>
                <strong>Sejak 2015</strong>
                <span>Melayani pelanggan karyawan dan keluarga di Cikarang dan Bekasi.</span>
              </div>
              <div>
                <strong>09.00 - 21.00 WIB</strong>
                <span>Buka setiap hari di Jl. KH Mamun Nawawi KM03, Sukasari, Serang Baru.</span>
              </div>
              <div>
                <strong>Rp150rb - Rp500rb</strong>
                <span>Kisaran paket umum frame &amp; lensa di toko, tersedia harga nett Kopkar.</span>
              </div>
            </div>

            <div className="kopkar-split-editorial">
              <div>
                <h2 id="kopkar-intro-heading">Dua opsi layanan yang siap kami dukung.</h2>
                <p>
                  Kami memahami setiap Koperasi memiliki tata cara dan kebijakan masing-masing.
                  Pilihan berikut bersifat terbuka dan dapat disesuaikan dengan kebutuhan anggota
                  serta jadwal yang diizinkan Pengurus.
                </p>
              </div>

              <div className="kopkar-options-list">
                <div className="kopkar-option-row">
                  <h3>A. Kunjungan / Bazaar &amp; Periksa Mata di Lokasi</h3>
                  <p>
                    Kami bersedia hadir ke lokasi Koperasi atau area perusahaan selama 1 hingga 2
                    hari tanpa biaya penyelenggaraan maupun sewa alat, membawa peralatan periksa
                    serta contoh bingkai dan lensa. Pesanan jadi diantar kembali dalam 3 hingga 5
                    hari kerja.
                  </p>
                </div>

                <div className="kopkar-option-row">
                  <h3>B. Layanan Rujukan / Voucher Anggota ke Toko</h3>
                  <p>
                    Anggota Koperasi dapat datang langsung ke Optik Zulfa 2 dengan membawa surat
                    pengantar atau voucher sesuai ketentuan Koperasi untuk pemeriksaan mata gratis,
                    mencoba koleksi lengkap di toko, maupun memproses resep dokter mata yang sudah
                    dimiliki.
                  </p>
                </div>

                <div className="kopkar-option-row">
                  <h3>Skema Harga Khusus (Nett) &amp; Kelengkapan Nota</h3>
                  <p>
                    Kami menyiapkan daftar harga khusus (nett) bagi Koperasi, sedangkan penetapan
                    harga maupun mekanisme pembayaran anggota sepenuhnya mengikuti kebijakan
                    Pengurus. Kwitansi berstempel dengan rincian frame dan lensa terpisah juga dapat
                    disiapkan apabila diperlukan anggota.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="ads-band" aria-labelledby="kopkar-lens-heading">
          <div className="container">
            <div className="section-intro">
              <h2 id="kopkar-lens-heading">Pilihan lensa yang tersedia.</h2>
              <p>
                Rincian daftar harga nett khusus Koperasi dapat kami sampaikan saat diskusi singkat
                atau dikirimkan langsung apabila Pengurus berkenan meninjau.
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

            <div className="kopkar-closing-note">
              <p>
                Apabila Bapak/Ibu Pengurus Koperasi berkenan, kami dengan senang hati meluangkan
                waktu untuk memperkenalkan diri secara singkat atau mengirimkan daftar harga khusus
                Koperasi sebagai bahan pertimbangan.
              </p>
              <div className="hero-actions">
                <a
                  href={PROPOSAL_PDF_URL}
                  download="Proposal-Kerjasama-Kopkar-Optik-Zulfa-2.pdf"
                  className="btn btn-primary"
                >
                  Unduh Proposal PDF (A4)
                </a>
                <TrackedLink
                  href={quickWhatsApp.kopkar}
                  external
                  eventName="whatsapp_click"
                  eventParams={{ intent: "kopkar_bottom_wa" }}
                  className="btn btn-secondary"
                >
                  Minta Daftar Harga Nett
                </TrackedLink>
                <Link href="/#tes-mata" className="text-link">
                  Coba Tes Mata Online
                </Link>
              </div>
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
