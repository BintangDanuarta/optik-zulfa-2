import Image from "next/image";

export default function PromoBanner() {
  return (
    <section id="promo" className="promo-banner" aria-label="Banner kacamata">
      <Image src="/images/hero-eyewear.jpg" alt="Pilihan kacamata Optik Zulfa 2" fill priority sizes="100vw" />
      <p className="promo-caption">Temukan gaya kacamata Anda.</p>
    </section>
  );
}