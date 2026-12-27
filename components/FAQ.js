"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { faqs } from "../data/store";
import { Reveal } from "./MotionPrimitives";

export default function FAQ({ items = null }) {
  const faqItems = Array.isArray(items) && items.length > 0 ? items : faqs;
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-heading">
      <div className="container faq-layout">
        <Reveal className="section-intro" style={{ marginBottom: 0 }}>
          <h2 id="faq-heading">Pertanyaan yang sering diajukan.</h2>
          <p>
            Hal-hal penting seputar reimburse asuransi perusahaan, paket Rp150.000, dan pemeriksaan
            mata gratis di Optik Zulfa 2.
          </p>
        </Reveal>

        <div className="faq-list">
          {faqItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div className="faq-item" key={item.question}>
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                >
                  <span>{item.question}</span>
                  <motion.span
                    className="faq-plus"
                    aria-hidden="true"
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    +
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: "hidden" }}
                    >
                      <p className="faq-answer">{item.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
