"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { quickWhatsApp, storeInfo } from "../data/store";
import { trackEvent } from "../lib/tracking";

const NAV_LINKS = [
  { href: "/jelajah-3d", label: "Ruang 3D" },
  { href: "/#tes-mata", label: "Tes Mata" },
  { href: "/asuransi-pt", label: "Asuransi PT" },
  { href: "/#koleksi", label: "Koleksi" },
  { href: "/artikel", label: "Artikel" },
  { href: "/#kontak", label: "Lokasi" },
];

export default function Header() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const menuOpen = openPath === pathname;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const overHero = pathname === "/" && !scrolled && !menuOpen;

  return (
    <>
      <header
        className={
          overHero
            ? "site-header site-header-floating site-header-hero"
            : "site-header site-header-floating site-header-scrolled"
        }
      >
        <div className="header-inner">
          <Link className="brand-link" href="/" aria-label="Beranda Optik Zulfa 2">
            <Image
              src={overHero ? "/images/logo-optik-zulfa-2-white.png" : "/images/logo-optik-zulfa-2.png"}
              alt="Logo Optik Zulfa 2"
              width={136}
              height={38}
              className="brand-logo"
              priority
            />
          </Link>

          <nav className="desktop-nav" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
                aria-current={
                  pathname === item.href ||
                  (item.href === "/artikel" && pathname.startsWith("/artikel/"))
                    ? "page"
                    : undefined
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <a
              href={quickWhatsApp.general}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary header-cta-desktop"
              onClick={() => trackEvent("whatsapp_click", { intent: "header_desktop" })}
            >
              Buat Janji
            </a>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
            >
              {menuOpen ? "Tutup" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="mobile-drawer" role="dialog" aria-label="Menu navigasi">
          <nav aria-label="Navigasi seluler">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
                aria-current={
                  pathname === item.href ||
                  (item.href === "/artikel" && pathname.startsWith("/artikel/"))
                    ? "page"
                    : undefined
                }
                onClick={() => setOpenPath(null)}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mobile-drawer-cta">
            <a
              href={quickWhatsApp.general}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              onClick={() => {
                trackEvent("whatsapp_click", { intent: "header_mobile" });
                setOpenPath(null);
              }}
            >
              Buat Janji ({storeInfo.whatsappDisplay})
            </a>
            <a
              href={storeInfo.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              onClick={() => {
                trackEvent("maps_click", { intent: "header_mobile" });
                setOpenPath(null);
              }}
            >
              Petunjuk Arah
            </a>
          </div>
        </div>
      )}
    </>
  );
}
