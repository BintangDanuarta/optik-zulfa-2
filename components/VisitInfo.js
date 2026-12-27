"use client";

import { motion } from "motion/react";
import { quickWhatsApp, storeInfo } from "../data/store";
import { trackEvent } from "../lib/tracking";
import { Reveal } from "./MotionPrimitives";

export default function VisitInfo() {
  return (
    <section id="kontak" className="visit-section" aria-labelledby="visit-heading">
      <div className="container">
        <Reveal>
          <div className="visit-card">
            <div style={{ display: "grid", gap: 16 }}>
              <h2 id="visit-heading">Kunjungi kami untuk periksa mata gratis.</h2>
              <p style={{ color: "#4b5563", maxWidth: "46ch" }}>
                Datang langsung untuk mencoba bingkai di etalase atau hubungi kami terlebih dahulu
                untuk menanyakan stok dan jadwal kunjungan.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 4 }}>
                <motion.a
                  href={quickWhatsApp.periksaGratis}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => trackEvent("whatsapp_click", { intent: "visit_booking" })}
                >
                  Hubungi Kami
                </motion.a>
                <motion.a
                  href={storeInfo.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => trackEvent("maps_click", { intent: "visit_maps" })}
                >
                  Petunjuk Arah
                </motion.a>
              </div>
            </div>

            <dl className="visit-details">
              <div>
                <dt>Alamat</dt>
                <dd>{storeInfo.address}</dd>
              </div>
              <div>
                <dt>Jam Buka</dt>
                <dd>{storeInfo.hours}</dd>
              </div>
              <div>
                <dt>Kontak</dt>
                <dd>{storeInfo.whatsappDisplay}</dd>
              </div>
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
