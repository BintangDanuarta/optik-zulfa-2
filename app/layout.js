import "./globals.css";

export const metadata = {
  title: "Optik Zulfa 2 | Kacamata untuk hari-hari Anda",
  description: "Jelajahi koleksi kacamata dan layanan Optik Zulfa 2 di Sukasari, Serang Baru, Bekasi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}