"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { categories } from "../data/products";
import ProductDialog from "./ProductDialog";

export default function Catalog({ fullPage = false, products }) {
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const triggerRef = useRef(null);
  const query = search.trim().toLocaleLowerCase("id");
  const filtered = products.filter((product) => {
    const matchesCategory = category === "Semua" || product.category === category;
    const searchable = `${product.name} ${product.category} ${product.shape} ${product.color}`;
    return matchesCategory && searchable.toLocaleLowerCase("id").includes(query);
  });
  const visible = fullPage || category !== "Semua" || query ? filtered : filtered.slice(0, 3);

  function openDetail(product, event) {
    triggerRef.current = event.currentTarget;
    setSelected(product);
  }

  function closeDetail() {
    setSelected(null);
    if (triggerRef.current?.isConnected) triggerRef.current.focus();
  }

  return (
    <section id="koleksi" className="section catalog-section" aria-labelledby="catalog-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">KOLEKSI</p>
          <h2 id="catalog-heading">{fullPage ? "Telusuri koleksi." : <>Temukan kacamata<br /><em>untuk pilihan Anda.</em></>}</h2>
        </div>
        <p>Gunakan filter untuk menemukan koleksi.<br />Buka kartu untuk membaca keterangannya.</p>
      </div>
      <div className="catalog-tools">
        <div className="category-list" role="group" aria-label="Filter kategori">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              className={category === item ? "category active" : "category"}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="search">
          <span className="sr-only">Cari koleksi</span>
          <input type="search" placeholder="Cari nama atau bentuk…" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
      </div>
      <div className="product-grid">
        {visible.map((product) => (
          <button type="button" className="product-card" key={product.id} onClick={(event) => openDetail(product, event)} aria-label={`Lihat detail ${product.name}`}>
            <div className="product-image">
              <Image src={product.image} alt={`Kacamata ${product.name}`} fill sizes="(max-width: 480px) 88vw, (max-width: 950px) 44vw, 30vw" />
              <span className="product-tag">{product.category}</span>
              <span className="product-detail">Lihat detail</span>
            </div>
            <div className="product-info">
              <h3>{product.name}</h3>
              <p>{product.shape}</p>
            </div>
          </button>
        ))}
      </div>
      {visible.length === 0 && <p className="empty-state">Tidak ada koleksi yang cocok. Coba kata lain atau pilih kategori Semua.</p>}
      <div className="catalog-bottom">
        <p role="status">Menampilkan {visible.length} dari {filtered.length} koleksi. Hubungi toko untuk memastikan ketersediaan.</p>
        {!fullPage && <Link className="text-link" href="/koleksi">Lihat semua koleksi</Link>}
      </div>
      <ProductDialog product={selected} onClose={closeDetail} />
    </section>
  );
}