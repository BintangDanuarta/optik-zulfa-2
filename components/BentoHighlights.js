"use client";

import Image from "next/image";
import Link from "next/link";
import { quickWhatsApp, storeInfo } from "../data/store";
import { trackEvent } from "../lib/tracking";
import { BentoInteractiveCard, ParallaxPhoto, Reveal } from "./MotionPrimitives";

export default function BentoHighlights() {
  return (
    <section id="keunggulan" className="bento-section" aria-labelledby="bento-heading">
      <div className="container">
        <Reveal className="section-head">
          <h2 id="bento-heading">Dirancang untuk kenyamanan mata Anda.</h2>
          <p>
            Pilihan bingkai harian dan lensa kerja dengan harga terbuka, layanan periksa langsung di
            toko, serta kesiapan berkas klaim kantor.
          </p>
        </Reveal>

        <div className="bento-grid">
          <BentoInteractiveCard className="bento-crimson bento-span-7" delay={0.02}>
            <div className="bento-split">
              <div className="bento-body">
                <p className="bento-stat">Rp150rb - Rp500rb</p>
                <h3>Paket Frame &amp; Lensa</h3>
                <p>
                  Mulai Rp150.000 untuk frame dan lensa standar. Tersedia upgrade ke Blueray,
                  Photocromic, atau Bluecromic sesuai resep.
                </p>
              </div>
              <div className="bento-photo-inset">
                <ParallaxPhoto>
                  <Image
                    src="/images/store/etalase-utama.webp"
                    alt="Koleksi etalase utama Optik Zulfa 2"
                    fill
                    sizes="(max-width: 959px) 90vw, 240px"
                  />
                </ParallaxPhoto>
              </div>
            </div>
            <div className="bento-actions">
              <a
                href={quickWhatsApp.promo150}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-light"
                onClick={() => trackEvent("whatsapp_click", { intent: "bento_paket" })}
              >
                Tanya Paket
              </a>
              <Link href="/promo-150rb" className="text-link-light">
                Rincian upgrade lensa
              </Link>
            </div>
          </BentoInteractiveCard>

          <BentoInteractiveCard className="bento-obsidian bento-span-5" delay={0.08}>
            <div className="bento-bg-photo" aria-hidden="true">
              <ParallaxPhoto reverse>
                <Image
                  src="/images/store/etalase-samping.webp"
                  alt=""
                  fill
                  sizes="(max-width: 959px) 90vw, 40vw"
                />
              </ParallaxPhoto>
            </div>
            <div className="bento-body">
              <p className="bento-stat">Gratis</p>
              <h3>Periksa Mata di Toko</h3>
              <p>
                Pengecekan minus, plus, dan silinder langsung di ruang periksa kami sebelum
                menentukan bingkai dan lensa.
              </p>
            </div>
            <div className="bento-actions">
              <a
                href={quickWhatsApp.periksaGratis}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost-dark"
                onClick={() => trackEvent("whatsapp_click", { intent: "bento_periksa" })}
              >
                Jadwalkan Periksa
              </a>
              <Link href="/periksa-mata-gratis" className="text-link-light">
                Info periksa mata gratis
              </Link>
            </div>
          </BentoInteractiveCard>

          <BentoInteractiveCard className="bento-light bento-span-5" delay={0.12}>
            <div className="bento-body">
              <p className="bento-stat" style={{ color: "#aa0000" }}>
                Reimburse PT
              </p>
              <h3>Asuransi Perusahaan</h3>
              <p>
                Menerima pengajuan menggunakan resep dokter mata maupun hasil periksa di toko,
                lengkap dengan kwitansi resmi berstempel untuk klaim kantor.
              </p>
            </div>
            <div className="bento-actions">
              <Link href="/asuransi-pt" className="btn btn-secondary">
                Alur Klaim
              </Link>
              <a
                href={quickWhatsApp.asuransiPt}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
                onClick={() => trackEvent("whatsapp_click", { intent: "bento_asuransi" })}
              >
                Konsultasi
              </a>
            </div>
          </BentoInteractiveCard>

          <BentoInteractiveCard className="bento-span-7" delay={0.16}>
            <div className="bento-split">
              <div className="bento-body">
                <p className="bento-stat">09.00 - 21.00</p>
                <h3>Buka Setiap Hari</h3>
                <p>
                  {storeInfo.address}. Waktu buka panjang memudahkan kunjungan sebelum masuk kerja
                  maupun sepulang aktivitas.
                </p>
              </div>
              <div className="bento-photo-inset">
                <ParallaxPhoto>
                  <Image
                    src="/images/store/etalase-vertikal.webp"
                    alt="Etalase vertikal 4 tingkat Optik Zulfa 2"
                    fill
                    sizes="(max-width: 959px) 90vw, 240px"
                  />
                </ParallaxPhoto>
              </div>
            </div>
            <div className="bento-actions">
              <a
                href={storeInfo.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-dark"
                onClick={() => trackEvent("maps_click", { intent: "bento_maps" })}
              >
                Petunjuk Arah
              </a>
              <a href="#jelajah-toko" className="text-link">
                Lihat ruang 3D
              </a>
            </div>
          </BentoInteractiveCard>
        </div>
      </div>
    </section>
  );
}
