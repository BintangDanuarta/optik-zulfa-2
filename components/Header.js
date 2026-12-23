"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Brand from "./Brand";

const links = [
  { href: "/koleksi", label: "Koleksi" },
  { href: "/#layanan", label: "Layanan" },
  { href: "/#kontak", label: "Informasi toko" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);

  function handleKeyDown(event) {
    if (open && event.key === "Escape") {
      setOpen(false);
      toggleRef.current?.focus();
    }
  }

  return (
    <header className="header" onKeyDown={handleKeyDown}>
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {links.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <button
          ref={toggleRef}
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? "Tutup menu" : "Menu"}
        </button>
      </div>
      <nav id="mobile-nav" className="mobile-nav" aria-label="Navigasi mobile" hidden={!open}>
        {links.map(({ href, label }) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}