import { Plus_Jakarta_Sans } from "next/font/google";
import AnalyticsScripts from "../components/AnalyticsScripts";
import BackToTop from "../components/BackToTop";
import VisitTracker from "../components/VisitTracker";
import { MotionProvider, ScrollProgressBar } from "../components/MotionPrimitives";
import { storeInfo } from "../data/store";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://optik-zulfa2.my.id";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  verification: {
    google:
      process.env.GOOGLE_SITE_VERIFICATION ||
      "uaW0kFBkWzMEWhZcsVNd58d8bMSeS5wgIdhP6mbBzqc",
  },
  title: {
    default: "Optik Zulfa 2 Bekasi",
    template: "%s | Optik Zulfa 2 Bekasi",
  },
};

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: storeInfo.name,
    inLanguage: "id-ID",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Optician",
    "@id": `${SITE_URL}/#organization`,
    name: storeInfo.name,
    url: SITE_URL,
    image: `${SITE_URL}/images/store/hero-etalase.webp`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/images/logo-optik-zulfa-2.png`,
    },
    sameAs: [
      "https://instagram.com/optikzulfa2",
      "https://tiktok.com/@optikzulfa2",
    ],
    description:
      "Optik kacamata di Jl. KH Mamun Nawawi (Cikarang-Cibarusah) KM03, Sukasari, Serang Baru, Bekasi. Periksa mata gratis, paket frame dan lensa mulai Rp150.000 hingga Rp500.000, lensa Blueray, Photocromic, Bluecromic, serta kelengkapan dokumen reimburse asuransi perusahaan.",
    telephone: "+62-813-8094-4094",
    priceRange: "Rp150.000 - Rp500.000",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jl. KH Mamun Nawawi (Cikarang-Cibarusah) KM03, Sukasari",
      addressLocality: "Serang Baru",
      addressRegion: "Bekasi, Jawa Barat",
      addressCountry: "ID",
    },
    areaServed: [
      { "@type": "AdministrativeArea", name: "Bekasi" },
      { "@type": "AdministrativeArea", name: "Kabupaten Bekasi" },
      { "@type": "AdministrativeArea", name: "Cikarang" },
      { "@type": "AdministrativeArea", name: "Serang Baru" },
      { "@type": "AdministrativeArea", name: "Cibarusah" },
    ],
    hasMap: storeInfo.mapsUrl,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "09:00",
        closes: "21:00",
      },
    ],
  },
];

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <AnalyticsScripts />
        <VisitTracker />
        <MotionProvider>
          <ScrollProgressBar />
          {children}
          <BackToTop />
        </MotionProvider>
      </body>
    </html>
  );
}
