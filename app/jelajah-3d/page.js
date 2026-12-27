import { pageMetadata } from "../../lib/metadata";
import FullScreen3DTour from "../../components/FullScreen3DTour";

export const metadata = pageMetadata(
  "/jelajah-3d",
  "Tur 3D Toko Kacamata di Serang Baru",
  "Jelajahi Optik Zulfa 2 di Serang Baru, Bekasi secara virtual. Lihat etalase kacamata dan ruang periksa mata sebelum berkunjung.",
  "/images/store/interior-wide.webp"
);

export default function Jelajah3DPage() {
  return <FullScreen3DTour />;
}
