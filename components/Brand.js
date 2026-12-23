import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/#beranda" className="brand" aria-label="Optik Zulfa 2, beranda">
      <svg viewBox="0 0 64 34" fill="none" aria-hidden="true">
        <rect x="2" y="9" width="25" height="20" rx="8" />
        <rect x="37" y="9" width="25" height="20" rx="8" />
        <path d="M27 16Q32 10 37 16M2 13V5M62 13V5" />
      </svg>
      <span>
        <strong>zulfa<span className="brand-number">2</span></strong>
        <small>OPTIK ZULFA 2</small>
      </span>
    </Link>
  );
}