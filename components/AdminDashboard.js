"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

const blank = () => ({ id: crypto.randomUUID(), name: "", category: "Kacamata optik", shape: "", color: "", image: "", description: "" });

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  useEffect(() => { fetch("/api/admin/products").then(async (r) => { if (!r.ok) throw new Error("Sesi admin berakhir. Silakan login kembali."); setProducts(await r.json()); }).catch((e) => setError(e.message)).finally(() => setBusy(false)); }, []);
  function update(id, key, value) { setProducts((items) => items.map((item) => item.id === id ? { ...item, [key]: value } : item)); }
  async function upload(id, file) {
    if (!file) return;
    setError(""); const form = new FormData(); form.set("image", file);
    try { const r = await fetch("/api/admin/upload", { method: "POST", body: form }); const data = await r.json(); if (!r.ok) throw new Error(data.error); update(id, "image", data.image); }
    catch (e) { setError(e.message || "Upload gagal."); }
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try { const r = await fetch("/api/admin/products", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(products) }); const data = await r.json(); if (!r.ok) throw new Error(data.error); setMessage("Katalog berhasil disimpan."); }
    catch (e) { setError(e.message || "Gagal menyimpan katalog."); }
    finally { setBusy(false); }
  }
  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); router.replace("/admin/login"); }
  return <main className="admin-shell"><header className="admin-top"><div><p className="eyebrow">OPTIK ZULFA 2 · ADMIN</p><h1>Kelola katalog</h1></div><div className="admin-actions"><Link className="text-link" href="/">Lihat website</Link><button className="button" type="button" onClick={logout}>Keluar</button></div></header>
    <p className="admin-note">Perubahan tampil di katalog publik setelah disimpan. Unggah foto JPG, PNG, WebP, atau AVIF (maks. 5 MB).</p>
    {error && <p className="admin-error" role="alert">{error}</p>}{message && <p className="admin-success" role="status">{message}</p>}
    {busy && products.length === 0 ? <p>Memuat katalog…</p> : <form onSubmit={save}><div className="admin-product-list">{products.map((p) => <article className="admin-product" key={p.id}><div className="admin-product-preview">{p.image && <Image src={p.image} alt="" fill sizes="160px" />}</div><div className="admin-product-fields"><label>Nama<input required value={p.name} onChange={(e) => update(p.id, "name", e.target.value)} /></label><label>Deskripsi<textarea required rows="3" value={p.description} onChange={(e) => update(p.id, "description", e.target.value)} /></label><div className="admin-field-row"><label>Kategori<select value={p.category} onChange={(e) => update(p.id, "category", e.target.value)}>{["Kacamata optik", "Kacamata hitam", "Lensa"].map((x) => <option key={x}>{x}</option>)}</select></label><label>Bentuk<input value={p.shape || ""} onChange={(e) => update(p.id, "shape", e.target.value)} /></label><label>Warna<input value={p.color || ""} onChange={(e) => update(p.id, "color", e.target.value)} /></label></div><label>Ganti foto<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => upload(p.id, e.target.files?.[0])} /></label><button className="admin-remove" type="button" onClick={() => setProducts((items) => items.filter((item) => item.id !== p.id))}>Hapus produk</button></div></article>)}</div><div className="admin-sticky-actions"><button className="button button-primary" type="button" onClick={() => setProducts((items) => [...items, blank()])}>Tambah produk</button><button className="button button-primary" disabled={busy}>{busy ? "Menyimpan…" : "Simpan katalog"}</button></div></form>}</main>;
}