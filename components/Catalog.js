"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { categories } from "../data/products";
import { trackEvent } from "../lib/tracking";
import { Reveal } from "./MotionPrimitives";
import ProductDialog from "./ProductDialog";

const EASE = [0.22, 1, 0.36, 1];

export default function Catalog({ fullPage = false, products = [] }) {
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const triggerRef = useRef(null);

  const query = search.trim().toLocaleLowerCase("id");
  const filtered = products.filter((product) => {
    const matchesCategory = category === "Semua" || product.category === category;
    const searchable = `${product.name} ${product.category} ${product.shape || ""} ${product.color || ""} ${product.price || ""}`;
    return matchesCategory && searchable.toLocaleLowerCase("id").includes(query);
  });

  const featuredFirst = [...filtered].sort(
    (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
  );
  const visible = fullPage || category !== "Semua" || query ? featuredFirst : featuredFirst.slice(0, 6);

  function openDetail(product, event) {
    triggerRef.current = event.currentTarget;
    setSelected(product);
    trackEvent("product_detail_open", { product: product.id, category: product.category });
  }

  function closeDetail() {
    setSelected(null);
    if (triggerRef.current?.isConnected) triggerRef.current.focus();
  }

  return (
    <section id="koleksi" className="catalog-section" aria-labelledby="catalog-heading">
      <div className="container">
        <Reveal className="section-intro">
          <h2 id="catalog-heading">
            {fullPage ? "Koleksi bingkai & paket lensa." : "Pilihan dari etalase kami."}
          </h2>
          <p>
            Pilih kartu untuk melihat detail bingkai, opsi upgrade lensa, dan cek ketersediaan di
            toko.
          </p>
        </Reveal>

        <div className="catalog-toolbar">
          <div className="category-list" role="group" aria-label="Filter kategori koleksi">
            {categories.map((item) => {
              const active = category === item;
              return (
                <motion.button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  className="choice-btn motion-pill-host"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setCategory(item)}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-cat-pill"
                      className="motion-pill-bg"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="motion-pill-text">{item}</span>
                </motion.button>
              );
            })}
          </div>

          <label className="search-field">
            <span className="sr-only">Cari nama, bentuk, atau warna bingkai</span>
            <input
              type="search"
              placeholder="Cari nama, bentuk, atau warna..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        {visible.length > 0 ? (
          <div className="product-grid">
            {visible.map((product, idx) => (
              <motion.button
                type="button"
                className="product-card"
                key={product.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.2), ease: EASE }}
                onClick={(event) => openDetail(product, event)}
                aria-label={`Lihat detail ${product.name}`}
              >
                <div className="product-media">
                  <Image
                    src={product.image}
                    alt={`${product.name} di Optik Zulfa 2`}
                    fill
                    sizes="(max-width: 639px) 92vw, (max-width: 959px) 46vw, 30vw"
                  />
                </div>
                <div className="product-body">
                  <span className="product-cat">{product.category}</span>
                  <h3>{product.name}</h3>
                  {product.shape && <p className="product-shape">{product.shape}</p>}
                </div>
              </motion.button>
            ))}
          </div>
        ) : (
          <motion.div
            className="state-box"
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p>
              <strong>Tidak ada koleksi yang cocok dengan pencarian Anda.</strong>
            </p>
            <p style={{ color: "#4b5563" }}>
              Coba kata kunci lain atau kembalikan filter ke semua kategori.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setCategory("Semua");
                setSearch("");
              }}
            >
              Reset Filter
            </button>
          </motion.div>
        )}

        <div className="catalog-footer">
          <p role="status">
            Menampilkan {visible.length} dari {filtered.length} koleksi.
          </p>
          {!fullPage && (
            <Link className="btn btn-secondary" href="/koleksi">
              Lihat Semua Koleksi ({products.length})
            </Link>
          )}
        </div>
      </div>

      <ProductDialog product={selected} onClose={closeDetail} />
    </section>
  );
}
