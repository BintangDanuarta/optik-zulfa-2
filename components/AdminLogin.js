"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) throw new Error((await response.json()).error || "Kata sandi salah.");
      router.replace("/admin");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="madmin-login-screen">
      <div className="madmin-login-box">
        <div className="madmin-login-banner">
          <Image
            src="/images/logo-optik-zulfa-2-white.png"
            alt="Logo Optik Zulfa 2"
            width={156}
            height={44}
            className="madmin-banner-logo"
            priority
          />
          <h1>Panel Admin Optik Zulfa 2</h1>
          <p>Kelola katalog, testimoni, FAQ, dan lihat pengunjung website dari HP.</p>
        </div>

        <form className="madmin-login-form" onSubmit={submit}>
          <div className="madmin-field">
            <label htmlFor="admin-password">Masukkan Kata Sandi</label>
            <div className="madmin-password-wrap">
              <input
                id="admin-password"
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                placeholder="Ketik kata sandi di sini"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="madmin-pw-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? "Tutup" : "Lihat"}
              </button>
            </div>
          </div>

          {error && (
            <p className="madmin-alert-error" role="alert">
              {error}
            </p>
          )}

          <button className="madmin-btn-primary" type="submit" disabled={busy}>
            {busy ? "Sedang masuk..." : "Masuk ke Admin"}
          </button>

          <Link href="/" className="madmin-back-website">
            ← Kembali ke Halaman Website
          </Link>
        </form>
      </div>
    </main>
  );
}
