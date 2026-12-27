import Image from "next/image";
import Link from "next/link";
import { quickWhatsApp, storeInfo } from "../data/store";

const SOCIAL_LINKS = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    handle: storeInfo.whatsappDisplay,
    href: quickWhatsApp.general,
    external: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@optikzulfa2",
    href: "https://instagram.com/optikzulfa2",
    external: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    id: "tiktok",
    label: "TikTok",
    handle: "@optikzulfa2",
    href: "https://tiktok.com/@optikzulfa2",
    external: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
      </svg>
    ),
  },
  {
    id: "email",
    label: "Email",
    handle: "halo@optik-zulfa2.my.id",
    href: "mailto:halo@optik-zulfa2.my.id",
    external: false,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-box">
            <Image
              src="/images/logo-optik-zulfa-2-white.png"
              alt="Logo Optik Zulfa 2"
              width={142}
              height={23}
              className="footer-brand-logo"
            />
            <p>{storeInfo.address}</p>
            <p>
              {storeInfo.hours} · {storeInfo.whatsappDisplay}
            </p>
          </div>

          <div className="footer-social-box">
            <p className="footer-social-heading">Terhubung</p>
            <ul className="footer-social-list" aria-label="Tautan media sosial Optik Zulfa 2">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className="footer-social-link"
                  >
                    <span className="footer-social-icon">{item.icon}</span>
                    <span className="footer-social-text">
                      <strong>{item.label}</strong>
                      <small>{item.handle}</small>
                    </span>
                    <span className="footer-social-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>Optik Zulfa 2 · Sukasari, Serang Baru, Bekasi.</p>
          <div className="footer-bottom-meta">
            <span>Paket mulai Rp150.000</span>
            <Link href="/periksa-mata-gratis" className="footer-admin-link">
              Periksa Mata Gratis
            </Link>
            <Link href="/artikel" className="footer-admin-link">
              Artikel
            </Link>
            <Link href="/admin" className="footer-admin-link">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
