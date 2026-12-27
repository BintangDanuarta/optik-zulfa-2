"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { insuranceReimburse, quickWhatsApp } from "../data/store";
import { trackEvent } from "../lib/tracking";
import { Reveal } from "./MotionPrimitives";

const EASE = [0.22, 1, 0.36, 1];

export default function InsuranceSection({ showPageLink = true }) {
  return (
    <section id="asuransi-pt" className="insurance-section" aria-labelledby="insurance-heading">
      <div className="container">
        <Reveal className="section-intro">
          <h2 id="insurance-heading">Klaim Reimburse Asuransi lebih rapi.</h2>
          <p>
            Bisa mengajukan dengan resep dokter mata yang sudah Anda miliki maupun hasil pemeriksaan
            mata gratis di toko, lengkap dengan kwitansi resmi berstempel untuk HRD dan asuransi
            perusahaan.
          </p>
        </Reveal>

        <div className="insurance-grid">
          <div className="insurance-docs">
            {insuranceReimburse.documents.map((doc, idx) => (
              <motion.div
                className="doc-item"
                key={doc.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ x: 5 }}
                transition={{ duration: 0.45, delay: idx * 0.07, ease: EASE }}
              >
                <h3>{doc.title}</h3>
                <p>{doc.detail}</p>
              </motion.div>
            ))}
          </div>

          <Reveal className="insurance-steps-box" delay={0.1}>
            <h3>Alur Pengajuan</h3>
            <ol className="step-list">
              {insuranceReimburse.steps.map((step, idx) => (
                <motion.li
                  key={step}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.08, ease: EASE }}
                >
                  {step}
                </motion.li>
              ))}
            </ol>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <motion.a
                href={quickWhatsApp.asuransiPt}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => trackEvent("whatsapp_click", { intent: "asuransi_pt_section" })}
              >
                Konsultasi Reimburse
              </motion.a>
              {showPageLink && (
                <Link href="/asuransi-pt" className="btn btn-secondary">
                  Detail Layanan
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
