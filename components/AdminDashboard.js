"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { categories } from "../data/products";

const EDITABLE_CATALOG_CATS = categories.filter((c) => c !== "Semua");

const TESTI_CATEGORIES = [
  { id: "frame", label: "Frame Harian" },
  { id: "bluecromic", label: "Lensa Bluecromic" },
  { id: "klaim", label: "Klaim & Kerja" },
];

const EASE = [0.22, 1, 0.36, 1];

function makeId(prefix) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}`;
}

function createBlankProduct() {
  return {
    id: makeId("frame"),
    name: "",
    category: "Paket 150rb",
    shape: "",
    color: "",
    price: "Mulai Rp150.000",
    lensNote: "Tersedia pilihan lensa standar, Blueray, Photocromic, dan Bluecromic.",
    image: "/images/store/etalase-utama.webp",
    description: "",
    featured: true,
    marketplaceUrl: "",
  };
}

function createBlankTestimonial() {
  return {
    id: makeId("testi"),
    category: "frame",
    tag: "Pelanggan Optik Zulfa 2",
    quote: "",
    customer: "",
    detail: "Frame & Lensa Optik Zulfa 2",
    image: "/images/testimonials/pelanggan-1.webp",
    alt: "",
  };
}

function createBlankFaq() {
  return {
    question: "",
    answer: "",
  };
}

function IconGrid({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </svg>
  );
}

function IconGlasses({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6.5" cy="13" r="4" />
      <circle cx="17.5" cy="13" r="4" />
      <path d="M10.5 13h3" />
      <path d="M2.5 12 4 7" />
      <path d="M21.5 12 20 7" />
    </svg>
  );
}

function IconChat({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.7-.3-3.9-.9L3 21l1.4-4.8A8.5 8.5 0 1 1 21 12Z" />
      <path d="M8.5 11.5h7" />
      <path d="M8.5 15h4.5" />
    </svg>
  );
}

function IconHelp({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M9.5 9.2a2.7 2.7 0 0 1 5.1 1c0 1.8-2.6 2.1-2.6 3.8" />
      <circle cx="12" cy="17.2" r="0.7" fill="currentColor" />
    </svg>
  );
}

function IconChart({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20h16" />
      <rect x="6" y="12" width="3" height="8" rx="1" />
      <rect x="11" y="7" width="3" height="13" rx="1" />
      <rect x="16" y="4" width="3" height="16" rx="1" />
    </svg>
  );
}

function IconUpload({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

const NAV_TABS = [
  { key: "menu", label: "Menu", Icon: IconGrid },
  { key: "katalog", label: "Katalog", Icon: IconGlasses },
  { key: "testimoni", label: "Testimoni", Icon: IconChat },
  { key: "faq", label: "FAQ", Icon: IconHelp },
  { key: "statistik", label: "Pengunjung", Icon: IconChart },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState("menu");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [products, setProducts] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [stats, setStats] = useState(null);

  const [toast, setToast] = useState({ type: "", text: "" });
  const [editingProduct, setEditingProduct] = useState(null); // { isNew, data }
  const [editingTesti, setEditingTesti] = useState(null); // { isNew, data }
  const [editingFaq, setEditingFaq] = useState(null); // { isNew, index, data }
  const [confirmDelete, setConfirmDelete] = useState(null); // { kind, idOrIndex, title }

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
  }, []);

  useEffect(() => {
    if (!toast.text) return undefined;
    const t = setTimeout(() => setToast({ type: "", text: "" }), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchAdminPayload = useCallback(async () => {
    const [prodRes, testiRes, faqRes, statsRes] = await Promise.all([
      fetch("/api/admin/products", { cache: "no-store" }),
      fetch("/api/admin/testimonials", { cache: "no-store" }),
      fetch("/api/admin/faqs", { cache: "no-store" }),
      fetch("/api/admin/stats", { cache: "no-store" }),
    ]);

    if ([prodRes, testiRes, faqRes, statsRes].some((r) => r.status === 401)) {
      return { unauthorized: true };
    }

    const [prodData, testiData, faqData, statsData] = await Promise.all([
      prodRes.json(),
      testiRes.json(),
      faqRes.json(),
      statsRes.json(),
    ]);

    return {
      unauthorized: false,
      products: Array.isArray(prodData) ? prodData : [],
      testimonials: Array.isArray(testiData) ? testiData : [],
      faqs: Array.isArray(faqData) ? faqData : [],
      visits: statsData?.visits || null,
    };
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const payload = await fetchAdminPayload();
      if (payload.unauthorized) {
        router.replace("/admin/login");
        return;
      }
      setProducts(payload.products);
      setTestimonials(payload.testimonials);
      setFaqs(payload.faqs);
      setStats(payload.visits);
    } catch {
      showToast("error", "Gagal memuat data. Coba muat ulang halaman.");
    } finally {
      setLoading(false);
    }
  }, [fetchAdminPayload, router, showToast]);

  useEffect(() => {
    let active = true;
    fetchAdminPayload()
      .then((payload) => {
        if (!active) return;
        if (payload.unauthorized) {
          router.replace("/admin/login");
          return;
        }
        setProducts(payload.products);
        setTestimonials(payload.testimonials);
        setFaqs(payload.faqs);
        setStats(payload.visits);
      })
      .catch(() => {
        if (active) showToast("error", "Gagal memuat data. Coba muat ulang halaman.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchAdminPayload, router, showToast]);

  async function uploadPhoto(file) {
    if (!file) return null;
    setUploading(true);
    try {
      const form = new FormData();
      form.set("image", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah foto.");
      showToast("success", "Foto berhasil dipilih!");
      return data.image;
    } catch (err) {
      showToast("error", err.message || "Gagal mengunggah foto.");
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function persistProducts(nextList, successMsg) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextList),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan katalog.");
      setProducts(nextList);
      setEditingProduct(null);
      showToast("success", successMsg);
    } catch (err) {
      showToast("error", err.message || "Gagal menyimpan katalog.");
    } finally {
      setSaving(false);
    }
  }

  async function persistTestimonials(nextList, successMsg) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextList),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan testimoni.");
      setTestimonials(nextList);
      setEditingTesti(null);
      showToast("success", successMsg);
    } catch (err) {
      showToast("error", err.message || "Gagal menyimpan testimoni.");
    } finally {
      setSaving(false);
    }
  }

  async function persistFaqs(nextList, successMsg) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextList),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan tanya jawab.");
      setFaqs(nextList);
      setEditingFaq(null);
      showToast("success", successMsg);
    } catch (err) {
      showToast("error", err.message || "Gagal menyimpan tanya jawab.");
    } finally {
      setSaving(false);
    }
  }

  function handleSaveProductForm(event) {
    event.preventDefault();
    if (!editingProduct) return;
    const item = editingProduct.data;
    if (!item.name.trim() || !item.description.trim()) {
      showToast("error", "Nama kacamata dan deskripsi wajib diisi.");
      return;
    }
    const nextList = editingProduct.isNew
      ? [item, ...products]
      : products.map((p) => (p.id === item.id ? item : p));
    persistProducts(nextList, "Katalog berhasil disimpan dan langsung tampil di website!");
  }

  function handleSaveTestiForm(event) {
    event.preventDefault();
    if (!editingTesti) return;
    const item = editingTesti.data;
    if (!item.customer.trim() || !item.quote.trim()) {
      showToast("error", "Nama pelanggan dan isi testimoni wajib diisi.");
      return;
    }
    const nextList = editingTesti.isNew
      ? [item, ...testimonials]
      : testimonials.map((t) => (t.id === item.id ? item : t));
    persistTestimonials(nextList, "Testimoni berhasil disimpan dan langsung tampil di website!");
  }

  function handleSaveFaqForm(event) {
    event.preventDefault();
    if (!editingFaq) return;
    const item = editingFaq.data;
    if (!item.question.trim() || !item.answer.trim()) {
      showToast("error", "Pertanyaan dan jawaban wajib diisi.");
      return;
    }
    const nextList = editingFaq.isNew
      ? [...faqs, item]
      : faqs.map((f, idx) => (idx === editingFaq.index ? item : f));
    persistFaqs(nextList, "Tanya jawab berhasil disimpan dan langsung tampil di website!");
  }

  async function executeDelete() {
    if (!confirmDelete) return;
    const { kind, idOrIndex } = confirmDelete;
    setConfirmDelete(null);
    if (kind === "katalog") {
      const next = products.filter((p) => p.id !== idOrIndex);
      await persistProducts(next, "Kacamata berhasil dihapus dari katalog.");
    } else if (kind === "testimoni") {
      const next = testimonials.filter((t) => t.id !== idOrIndex);
      await persistTestimonials(next, "Testimoni berhasil dihapus.");
    } else if (kind === "faq") {
      const next = faqs.filter((_, idx) => idx !== idOrIndex);
      await persistFaqs(next, "Pertanyaan berhasil dihapus.");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  function switchTab(nextTab) {
    setEditingProduct(null);
    setEditingTesti(null);
    setEditingFaq(null);
    setTab(nextTab);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const isEditingForm = Boolean(editingProduct || editingTesti || editingFaq);
  const maxDayViews = Math.max(1, ...(stats?.last7Days || []).map((d) => d.views));

  return (
    <div className="madmin-root">
      <div className="madmin-app">
        <AnimatePresence>
          {toast.text && (
            <motion.div
              className={`madmin-toast ${toast.type === "error" ? "is-error" : "is-success"}`}
              role="status"
              initial={{ opacity: 0, y: -18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.22, ease: EASE }}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                className="madmin-toast-close"
                aria-label="Tutup notifikasi"
                onClick={() => setToast({ type: "", text: "" })}
              >
                ×
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TOP BAR FOR MENU HOME */}
        {tab === "menu" && (
          <header className="madmin-hero-card">
            <div className="madmin-hero-top">
              <div className="madmin-hero-brand">
                <Image
                  src="/images/logo-optik-zulfa-2-white.png"
                  alt="Logo Optik Zulfa 2"
                  width={132}
                  height={36}
                  className="madmin-hero-logo"
                  priority
                />
                <span className="madmin-status-badge">
                  <span className="madmin-status-dot" aria-hidden="true" />
                  Website Aktif
                </span>
              </div>

              <div className="madmin-hero-actions">
                <Link href="/" className="madmin-hero-pill">
                  Lihat Web
                </Link>
                <button type="button" className="madmin-hero-pill" onClick={handleLogout}>
                  Keluar
                </button>
              </div>
            </div>

            <div className="madmin-greeting">
              <h1>Halo, Ibu</h1>
              <p>Pilih menu di bawah untuk memperbarui isi website Optik Zulfa 2.</p>
            </div>

            <div className="madmin-hero-stats">
              <button
                type="button"
                className="madmin-hero-stat-item"
                onClick={() => switchTab("statistik")}
              >
                <span>Kunjungan Hari Ini</span>
                <strong>{loading ? "..." : stats?.todayViews ?? 0}</strong>
              </button>
              <button
                type="button"
                className="madmin-hero-stat-item"
                onClick={() => switchTab("statistik")}
              >
                <span>Total Kunjungan</span>
                <strong>{loading ? "..." : stats?.totalViews ?? 0}</strong>
              </button>
              <button
                type="button"
                className="madmin-hero-stat-item"
                onClick={() => switchTab("statistik")}
              >
                <span>Klik WhatsApp</span>
                <strong>{loading ? "..." : stats?.totalWaClicks ?? 0}</strong>
              </button>
            </div>
          </header>
        )}

        {/* SUBVIEW HEADER BAR */}
        {tab !== "menu" && !isEditingForm && (
          <header className="madmin-subbar">
            <button type="button" className="madmin-back-btn" onClick={() => switchTab("menu")}>
              ← Menu
            </button>
            <h1 className="madmin-subbar-title">
              {tab === "katalog"
                ? "Katalog Kacamata"
                : tab === "testimoni"
                ? "Testimoni Pelanggan"
                : tab === "faq"
                ? "Tanya Jawab (FAQ)"
                : "Kunjungan Situs"}
            </h1>
            {tab === "katalog" && (
              <button
                type="button"
                className="madmin-add-btn"
                onClick={() => setEditingProduct({ isNew: true, data: createBlankProduct() })}
              >
                + Tambah
              </button>
            )}
            {tab === "testimoni" && (
              <button
                type="button"
                className="madmin-add-btn"
                onClick={() => setEditingTesti({ isNew: true, data: createBlankTestimonial() })}
              >
                + Tambah
              </button>
            )}
            {tab === "faq" && (
              <button
                type="button"
                className="madmin-add-btn"
                onClick={() => setEditingFaq({ isNew: true, index: -1, data: createBlankFaq() })}
              >
                + Tambah
              </button>
            )}
            {tab === "statistik" && (
              <button type="button" className="madmin-refresh-btn" onClick={loadAllData}>
                Muat Ulang
              </button>
            )}
          </header>
        )}

        {/* MAIN VIEW AREA */}
        <main className="madmin-main">
          {loading && products.length === 0 && tab !== "menu" ? (
            <div className="madmin-empty-card">
              <p>Sedang mengambil data terbaru...</p>
            </div>
          ) : null}

          {/* 1. MENU UTAMA 2x2 ALA BCA MOBILE */}
          {tab === "menu" && (
            <section className="madmin-menu-section" aria-label="Menu utama admin">
              <h2 className="madmin-section-label">Menu Utama</h2>
              <div className="madmin-bca-grid">
                <motion.button
                  type="button"
                  className="madmin-bca-tile"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => switchTab("katalog")}
                >
                  <span className="madmin-tile-icon is-red">
                    <IconGlasses size={28} />
                  </span>
                  <div className="madmin-tile-copy">
                    <strong>Katalog Kacamata</strong>
                    <span>{products.length} koleksi bingkai</span>
                  </div>
                </motion.button>

                <motion.button
                  type="button"
                  className="madmin-bca-tile"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => switchTab("testimoni")}
                >
                  <span className="madmin-tile-icon is-green">
                    <IconChat size={28} />
                  </span>
                  <div className="madmin-tile-copy">
                    <strong>Testimoni Pelanggan</strong>
                    <span>{testimonials.length} ulasan foto</span>
                  </div>
                </motion.button>

                <motion.button
                  type="button"
                  className="madmin-bca-tile"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => switchTab("faq")}
                >
                  <span className="madmin-tile-icon is-blue">
                    <IconHelp size={28} />
                  </span>
                  <div className="madmin-tile-copy">
                    <strong>Tanya Jawab (FAQ)</strong>
                    <span>{faqs.length} pertanyaan umum</span>
                  </div>
                </motion.button>

                <motion.button
                  type="button"
                  className="madmin-bca-tile"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => switchTab("statistik")}
                >
                  <span className="madmin-tile-icon is-amber">
                    <IconChart size={28} />
                  </span>
                  <div className="madmin-tile-copy">
                    <strong>Kunjungan Situs</strong>
                    <span>{stats?.last7Views ?? 0} kunjungan 7 hari</span>
                  </div>
                </motion.button>
              </div>

              <div className="madmin-tip-card">
                <strong>Cara pakai mudah:</strong>
                <p>
                  Ketuk salah satu menu di atas untuk menambah foto, mengubah tulisan, atau melihat
                  jumlah pengunjung website. Semua perubahan yang disimpan langsung tampil di
                  website.
                </p>
              </div>
            </section>
          )}

          {/* 2. KATALOG LIST */}
          {tab === "katalog" && !editingProduct && (
            <section className="madmin-list-wrap" aria-label="Daftar katalog kacamata">
              {products.length === 0 ? (
                <div className="madmin-empty-card">
                  <strong>Belum ada katalog kacamata.</strong>
                  <p>Ketuk tombol + Tambah di kanan atas untuk menambahkan bingkai pertama.</p>
                </div>
              ) : (
                products.map((item) => (
                  <article className="madmin-item-card" key={item.id}>
                    <div className="madmin-item-top">
                      <div className="madmin-item-thumb">
                        {item.image && (
                          <Image src={item.image} alt={item.name || "Foto kacamata"} fill sizes="88px" />
                        )}
                      </div>
                      <div className="madmin-item-info">
                        <div className="madmin-item-badges">
                          <span className="madmin-chip">{item.category}</span>
                          {item.featured && <span className="madmin-chip is-red">Unggulan</span>}
                        </div>
                        <h2>{item.name}</h2>
                        <p>{item.description}</p>
                      </div>
                    </div>

                    <div className="madmin-item-actions">
                      <button
                        type="button"
                        className="madmin-btn-edit"
                        onClick={() => setEditingProduct({ isNew: false, data: { ...item } })}
                      >
                        Ubah
                      </button>
                      <button
                        type="button"
                        className="madmin-btn-delete"
                        onClick={() =>
                          setConfirmDelete({ kind: "katalog", idOrIndex: item.id, title: item.name })
                        }
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                ))
              )}
            </section>
          )}

          {/* 2B. KATALOG FORM (1 ITEM FOKUS) */}
          {tab === "katalog" && editingProduct && (
            <form className="madmin-form-sheet" onSubmit={handleSaveProductForm}>
              <div className="madmin-form-head">
                <button
                  type="button"
                  className="madmin-back-btn"
                  onClick={() => setEditingProduct(null)}
                >
                  ← Batal
                </button>
                <h2>{editingProduct.isNew ? "Tambah Kacamata" : "Ubah Kacamata"}</h2>
              </div>

              <div className="madmin-photo-picker">
                <div className="madmin-photo-preview">
                  <Image
                    src={editingProduct.data.image}
                    alt="Pratinjau foto kacamata"
                    fill
                    sizes="320px"
                  />
                </div>
                <label className="madmin-upload-btn">
                  <IconUpload size={20} />
                  <span>{uploading ? "Sedang mengunggah foto..." : "Pilih Foto dari Galeri HP"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={uploading}
                    onChange={async (e) => {
                      const img = await uploadPhoto(e.target.files?.[0]);
                      if (img) {
                        setEditingProduct((prev) => ({
                          ...prev,
                          data: { ...prev.data, image: img },
                        }));
                      }
                    }}
                  />
                </label>
              </div>

              <div className="madmin-field">
                <label htmlFor="prod-name">Nama Bingkai / Kacamata</label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  placeholder="Contoh: Frame Bulat Titanium Ringan"
                  value={editingProduct.data.name}
                  onChange={(e) =>
                    setEditingProduct((prev) => ({
                      ...prev,
                      data: { ...prev.data, name: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="madmin-field">
                <label htmlFor="prod-cat">Kategori</label>
                <select
                  id="prod-cat"
                  value={editingProduct.data.category}
                  onChange={(e) =>
                    setEditingProduct((prev) => ({
                      ...prev,
                      data: { ...prev.data, category: e.target.value },
                    }))
                  }
                >
                  {EDITABLE_CATALOG_CATS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="madmin-field-two">
                <div className="madmin-field">
                  <label htmlFor="prod-shape">Bentuk Bingkai</label>
                  <input
                    id="prod-shape"
                    type="text"
                    placeholder="Contoh: Bulat tipis"
                    value={editingProduct.data.shape || ""}
                    onChange={(e) =>
                      setEditingProduct((prev) => ({
                        ...prev,
                        data: { ...prev.data, shape: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="madmin-field">
                  <label htmlFor="prod-color">Warna</label>
                  <input
                    id="prod-color"
                    type="text"
                    placeholder="Contoh: Hitam Matte"
                    value={editingProduct.data.color || ""}
                    onChange={(e) =>
                      setEditingProduct((prev) => ({
                        ...prev,
                        data: { ...prev.data, color: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div className="madmin-field">
                <label htmlFor="prod-desc">Deskripsi Singkat</label>
                <textarea
                  id="prod-desc"
                  rows={4}
                  required
                  placeholder="Ceritakan keunggulan bingkai ini, misalnya ringan dipakai seharian dan cocok untuk lensa Bluecromic."
                  value={editingProduct.data.description}
                  onChange={(e) =>
                    setEditingProduct((prev) => ({
                      ...prev,
                      data: { ...prev.data, description: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="madmin-field">
                <label htmlFor="prod-lens">Catatan Lensa (Opsional)</label>
                <input
                  id="prod-lens"
                  type="text"
                  placeholder="Contoh: Bisa upgrade ke Blueray / Photocromic / Bluecromic"
                  value={editingProduct.data.lensNote || ""}
                  onChange={(e) =>
                    setEditingProduct((prev) => ({
                      ...prev,
                      data: { ...prev.data, lensNote: e.target.value },
                    }))
                  }
                />
              </div>

              <label className="madmin-toggle-row">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.data.featured)}
                  onChange={(e) =>
                    setEditingProduct((prev) => ({
                      ...prev,
                      data: { ...prev.data, featured: e.target.checked },
                    }))
                  }
                />
                <span>Tampilkan di halaman depan website (Unggulan)</span>
              </label>

              <button type="submit" className="madmin-btn-primary" disabled={saving || uploading}>
                {saving ? "Menyimpan..." : "Simpan Kacamata"}
              </button>
            </form>
          )}

          {/* 3. TESTIMONI LIST */}
          {tab === "testimoni" && !editingTesti && (
            <section className="madmin-list-wrap" aria-label="Daftar testimoni pelanggan">
              {testimonials.length === 0 ? (
                <div className="madmin-empty-card">
                  <strong>Belum ada testimoni.</strong>
                  <p>Ketuk + Tambah di kanan atas untuk memasukkan foto dan cerita pelanggan.</p>
                </div>
              ) : (
                testimonials.map((item) => (
                  <article className="madmin-item-card" key={item.id}>
                    <div className="madmin-item-top">
                      <div className="madmin-item-thumb">
                        {item.image && (
                          <Image src={item.image} alt={item.customer} fill sizes="88px" />
                        )}
                      </div>
                      <div className="madmin-item-info">
                        <div className="madmin-item-badges">
                          <span className="madmin-chip">{item.tag}</span>
                        </div>
                        <h2>{item.customer}</h2>
                        <p>&ldquo;{item.quote}&rdquo;</p>
                      </div>
                    </div>

                    <div className="madmin-item-actions">
                      <button
                        type="button"
                        className="madmin-btn-edit"
                        onClick={() => setEditingTesti({ isNew: false, data: { ...item } })}
                      >
                        Ubah
                      </button>
                      <button
                        type="button"
                        className="madmin-btn-delete"
                        onClick={() =>
                          setConfirmDelete({
                            kind: "testimoni",
                            idOrIndex: item.id,
                            title: item.customer,
                          })
                        }
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                ))
              )}
            </section>
          )}

          {/* 3B. TESTIMONI FORM */}
          {tab === "testimoni" && editingTesti && (
            <form className="madmin-form-sheet" onSubmit={handleSaveTestiForm}>
              <div className="madmin-form-head">
                <button
                  type="button"
                  className="madmin-back-btn"
                  onClick={() => setEditingTesti(null)}
                >
                  ← Batal
                </button>
                <h2>{editingTesti.isNew ? "Tambah Testimoni" : "Ubah Testimoni"}</h2>
              </div>

              <div className="madmin-photo-picker">
                <div className="madmin-photo-preview">
                  <Image
                    src={editingTesti.data.image}
                    alt="Pratinjau foto pelanggan"
                    fill
                    sizes="320px"
                  />
                </div>
                <label className="madmin-upload-btn">
                  <IconUpload size={20} />
                  <span>{uploading ? "Sedang mengunggah foto..." : "Pilih Foto Pelanggan dari HP"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={uploading}
                    onChange={async (e) => {
                      const img = await uploadPhoto(e.target.files?.[0]);
                      if (img) {
                        setEditingTesti((prev) => ({
                          ...prev,
                          data: { ...prev.data, image: img },
                        }));
                      }
                    }}
                  />
                </label>
              </div>

              <div className="madmin-field">
                <label htmlFor="testi-customer">Nama Pelanggan</label>
                <input
                  id="testi-customer"
                  type="text"
                  required
                  placeholder="Contoh: Ibu Rina · Serang Baru"
                  value={editingTesti.data.customer}
                  onChange={(e) =>
                    setEditingTesti((prev) => ({
                      ...prev,
                      data: { ...prev.data, customer: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="madmin-field">
                <label htmlFor="testi-quote">Isi Testimoni / Cerita Pelanggan</label>
                <textarea
                  id="testi-quote"
                  rows={4}
                  required
                  placeholder="Tulis ucapan atau kesan pelanggan di sini..."
                  value={editingTesti.data.quote}
                  onChange={(e) =>
                    setEditingTesti((prev) => ({
                      ...prev,
                      data: { ...prev.data, quote: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="madmin-field-two">
                <div className="madmin-field">
                  <label htmlFor="testi-cat">Kategori</label>
                  <select
                    id="testi-cat"
                    value={editingTesti.data.category}
                    onChange={(e) =>
                      setEditingTesti((prev) => ({
                        ...prev,
                        data: { ...prev.data, category: e.target.value },
                      }))
                    }
                  >
                    {TESTI_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="madmin-field">
                  <label htmlFor="testi-tag">Label Singkat</label>
                  <input
                    id="testi-tag"
                    type="text"
                    placeholder="Contoh: Lensa Bluecromic"
                    value={editingTesti.data.tag || ""}
                    onChange={(e) =>
                      setEditingTesti((prev) => ({
                        ...prev,
                        data: { ...prev.data, tag: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div className="madmin-field">
                <label htmlFor="testi-detail">Keterangan Bingkai / Lensa</label>
                <input
                  id="testi-detail"
                  type="text"
                  placeholder="Contoh: Frame bulat tipis · Lensa Bluecromic"
                  value={editingTesti.data.detail || ""}
                  onChange={(e) =>
                    setEditingTesti((prev) => ({
                      ...prev,
                      data: { ...prev.data, detail: e.target.value },
                    }))
                  }
                />
              </div>

              <button type="submit" className="madmin-btn-primary" disabled={saving || uploading}>
                {saving ? "Menyimpan..." : "Simpan Testimoni"}
              </button>
            </form>
          )}

          {/* 4. FAQ LIST */}
          {tab === "faq" && !editingFaq && (
            <section className="madmin-list-wrap" aria-label="Daftar tanya jawab FAQ">
              {faqs.length === 0 ? (
                <div className="madmin-empty-card">
                  <strong>Belum ada pertanyaan FAQ.</strong>
                  <p>Ketuk + Tambah di kanan atas untuk menulis pertanyaan yang sering ditanyakan.</p>
                </div>
              ) : (
                faqs.map((item, idx) => (
                  <article className="madmin-item-card" key={`${item.question}-${idx}`}>
                    <div className="madmin-faq-head">
                      <span className="madmin-faq-num">{idx + 1}</span>
                      <div className="madmin-item-info">
                        <h2>{item.question}</h2>
                        <p>{item.answer}</p>
                      </div>
                    </div>

                    <div className="madmin-item-actions">
                      <button
                        type="button"
                        className="madmin-btn-edit"
                        onClick={() =>
                          setEditingFaq({ isNew: false, index: idx, data: { ...item } })
                        }
                      >
                        Ubah
                      </button>
                      <button
                        type="button"
                        className="madmin-btn-delete"
                        onClick={() =>
                          setConfirmDelete({
                            kind: "faq",
                            idOrIndex: idx,
                            title: item.question,
                          })
                        }
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                ))
              )}
            </section>
          )}

          {/* 4B. FAQ FORM */}
          {tab === "faq" && editingFaq && (
            <form className="madmin-form-sheet" onSubmit={handleSaveFaqForm}>
              <div className="madmin-form-head">
                <button
                  type="button"
                  className="madmin-back-btn"
                  onClick={() => setEditingFaq(null)}
                >
                  ← Batal
                </button>
                <h2>{editingFaq.isNew ? "Tambah Pertanyaan" : "Ubah Pertanyaan"}</h2>
              </div>

              <div className="madmin-field">
                <label htmlFor="faq-q">Pertanyaan Pelanggan</label>
                <textarea
                  id="faq-q"
                  rows={2}
                  required
                  placeholder="Contoh: Apakah bisa pakai resep dari dokter mata?"
                  value={editingFaq.data.question}
                  onChange={(e) =>
                    setEditingFaq((prev) => ({
                      ...prev,
                      data: { ...prev.data, question: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="madmin-field">
                <label htmlFor="faq-a">Jawaban Optik Zulfa 2</label>
                <textarea
                  id="faq-a"
                  rows={5}
                  required
                  placeholder="Tulis jawaban yang jelas dan ramah untuk pelanggan..."
                  value={editingFaq.data.answer}
                  onChange={(e) =>
                    setEditingFaq((prev) => ({
                      ...prev,
                      data: { ...prev.data, answer: e.target.value },
                    }))
                  }
                />
              </div>

              <button type="submit" className="madmin-btn-primary" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Tanya Jawab"}
              </button>
            </form>
          )}

          {/* 5. STATISTIK KUNJUNGAN */}
          {tab === "statistik" && (
            <section className="madmin-stats-wrap" aria-label="Statistik kunjungan website">
              <div className="madmin-stat-cards">
                <div className="madmin-stat-card is-highlight">
                  <span>Hari Ini (WIB)</span>
                  <strong>{stats?.todayViews ?? 0}</strong>
                  <small>{stats?.todayUnique ?? 0} pengunjung unik</small>
                </div>
                <div className="madmin-stat-card">
                  <span>7 Hari Terakhir</span>
                  <strong>{stats?.last7Views ?? 0}</strong>
                  <small>{stats?.last7WaClicks ?? 0} klik WhatsApp</small>
                </div>
                <div className="madmin-stat-card">
                  <span>Total Semua Waktu</span>
                  <strong>{stats?.totalViews ?? 0}</strong>
                  <small>{stats?.totalWaClicks ?? 0} total klik WhatsApp</small>
                </div>
              </div>

              <div className="madmin-chart-card">
                <div className="madmin-chart-head">
                  <h2>Kunjungan 7 Hari Terakhir</h2>
                  <span>Jumlah buka halaman</span>
                </div>
                <div className="madmin-bar-chart" role="list" aria-label="Grafik kunjungan harian">
                  {(stats?.last7Days || []).map((day) => {
                    const pct = Math.max(8, Math.round((day.views / maxDayViews) * 100));
                    return (
                      <div className="madmin-bar-col" key={day.date} role="listitem">
                        <span className="madmin-bar-val">{day.views}</span>
                        <div className="madmin-bar-track">
                          <div
                            className={`madmin-bar-fill ${day.shortLabel === "Hari ini" ? "is-today" : ""}`}
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="madmin-bar-day">{day.shortLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="madmin-chart-card">
                <div className="madmin-chart-head">
                  <h2>Halaman Paling Sering Dibuka</h2>
                </div>
                {stats?.topPages?.length ? (
                  <ul className="madmin-pages-list">
                    {stats.topPages.map((pg) => (
                      <li key={pg.path}>
                        <span>{pg.label}</span>
                        <strong>{pg.views} kali</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="madmin-muted-note">
                    Data halaman akan otomatis terisi begitu ada pengunjung membuka website.
                  </p>
                )}
              </div>
            </section>
          )}
        </main>

        {/* FLOATING MATERIAL 3 BOTTOM NAVIGATION DOCK */}
        {!isEditingForm && (
          <nav className="madmin-bottom-dock" aria-label="Navigasi cepat admin">
            {NAV_TABS.map(({ key, label, Icon }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  className={`madmin-dock-item ${active ? "is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={() => switchTab(key)}
                >
                  <span className="madmin-dock-pill">
                    <Icon size={21} />
                  </span>
                  <span className="madmin-dock-label">{label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* CONFIRM DELETE MODAL */}
        <AnimatePresence>
          {confirmDelete && (
            <motion.div
              className="madmin-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-label="Konfirmasi hapus data"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setConfirmDelete(null);
              }}
            >
              <motion.div
                className="madmin-confirm-sheet"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.96 }}
                transition={{ duration: 0.22, ease: EASE }}
              >
                <h3>Hapus data ini?</h3>
                <p>
                  &ldquo;{confirmDelete.title}&rdquo; akan dihapus dari website Optik Zulfa 2.
                </p>
                <div className="madmin-confirm-actions">
                  <button
                    type="button"
                    className="madmin-btn-secondary"
                    onClick={() => setConfirmDelete(null)}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    className="madmin-btn-danger"
                    onClick={executeDelete}
                  >
                    Ya, Hapus
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
