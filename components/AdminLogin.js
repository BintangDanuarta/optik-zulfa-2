"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      if (!response.ok) throw new Error((await response.json()).error || "Login gagal.");
      router.replace("/admin");
    } catch (e) { setError(e.message); setBusy(false); }
  }
  return <main className="admin-shell"><Link href="/" className="text-link">← Kembali ke website</Link><section className="admin-panel admin-login"><p className="eyebrow">AREA ADMIN</p><h1>Masuk untuk mengelola katalog.</h1><form onSubmit={submit}><label>Kata sandi administrator<input autoComplete="current-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label><button className="button button-primary" disabled={busy}>{busy ? "Memeriksa…" : "Masuk"}</button>{error && <p className="admin-error" role="alert">{error}</p>}</form></section></main>;
}