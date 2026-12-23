import Link from "next/link";
import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <Brand />
        <nav aria-label="Navigasi footer">
          <Link href="/koleksi">Koleksi</Link>
          <Link href="/#layanan">Layanan</Link>
          <Link href="/#kontak">Informasi toko</Link>
        </nav>
        <Link className="back-top" href="/#beranda">Kembali ke atas ↑</Link>
      </div>
      <div className="footer-bottom">
        <span>Optik Zulfa 2</span>
        <span>Optik Zulfa 2 · Paket frame &amp; lensa, lensa, softlens, pemeriksaan mata gratis</span>
      </div>
    </footer>
  );
}