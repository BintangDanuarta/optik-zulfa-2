"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { buildWhatsAppUrl } from "../data/store";
import { trackEvent } from "../lib/tracking";

export default function ProductDialog({ product, onClose }) {
  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  const waHref = product
    ? buildWhatsAppUrl(
        `Halo Optik Zulfa 2, saya ingin menanyakan ketersediaan "${product.name}" beserta opsi lensa yang cocok.`
      )
    : "#";

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="motion-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail ${product.name}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            className="product-modal-panel"
            initial={{ opacity: 0, scale: 0.91, y: 22 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
          >
            <div className="dialog-inner">
              <button
                className="dialog-close"
                type="button"
                aria-label="Tutup detail produk"
                autoFocus
                onClick={onClose}
              >
                ×
              </button>

              <div className="dialog-media">
                <Image
                  src={product.image}
                  alt={`${product.name} di Optik Zulfa 2`}
                  fill
                  sizes="(max-width: 639px) 92vw, 380px"
                />
              </div>

              <div className="dialog-copy">
                <span className="product-cat">{product.category}</span>
                <h2>{product.name}</h2>
                <p className="dialog-meta">{product.description}</p>
                {product.shape && (
                  <p className="dialog-meta">
                    <strong>Bentuk:</strong> {product.shape}
                  </p>
                )}
                {product.color && (
                  <p className="dialog-meta">
                    <strong>Warna:</strong> {product.color}
                  </p>
                )}
                {product.lensNote && (
                  <p className="dialog-meta">
                    <strong>Opsi Lensa:</strong> {product.lensNote}
                  </p>
                )}

                <div className="dialog-actions">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    onClick={() => {
                      trackEvent("whatsapp_click", { intent: "product_dialog", product: product.id });
                      onClose();
                    }}
                  >
                    Cek Ketersediaan
                  </a>
                  {product.marketplaceUrl && (
                    <a
                      href={product.marketplaceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      onClick={() => trackEvent("marketplace_click", { product: product.id })}
                    >
                      Buka di Marketplace
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
