export const storeInfo = {
  name: "Optik Zulfa 2",
  shortLocation: "Sukasari, Serang Baru, Bekasi",
  address: "Jl. KH Mamun Nawawi (Cikarang-Cibarusah) KM03, Sukasari, Serang Baru, Bekasi",
  hours: "Setiap hari, 09.00 - 21.00 WIB",
  whatsappNumber: "6281380944094",
  whatsappDisplay: "0813-8094-4094",
  mapsUrl: "https://share.google/zxuu9wt6IjDr4AoP6",
  priceRange: "Rp150.000 - Rp500.000",
};

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${storeInfo.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const quickWhatsApp = {
  general: buildWhatsAppUrl(
    "Halo Optik Zulfa 2, saya ingin konsultasi pilihan frame dan jadwal periksa mata."
  ),
  promo150: buildWhatsAppUrl(
    "Halo Optik Zulfa 2, boleh info pilihan paket frame dan lensa mulai Rp150.000?"
  ),
  asuransiPt: buildWhatsAppUrl(
    "Halo Optik Zulfa 2, saya ingin menanyakan kelengkapan kwitansi dan pengajuan reimburse asuransi perusahaan (pakai resep dokter atau periksa di toko)."
  ),
  periksaGratis: buildWhatsAppUrl(
    "Halo Optik Zulfa 2, saya ingin menjadwalkan periksa mata gratis di toko."
  ),
  kopkar: buildWhatsAppUrl(
    "Halo Optik Zulfa 2, saya dari Pengurus Koperasi Karyawan ingin berdiskusi singkat mengenai penawaran kerja sama pengadaan kacamata dan pemeriksaan mata."
  ),
};

export const lensUpgrades = [
  {
    id: "standar",
    name: "Standar Bening",
    subtitle: "Termasuk paket mulai Rp150.000",
    image: "/images/lenses/lensa-standar.webp",
    summary: "Lensa bening ringan untuk koreksi minus, plus, dan silinder pemakaian harian.",
    bestFor: "Aktivitas harian, membaca, atau kacamata cadangan.",
  },
  {
    id: "blueray",
    name: "Blueray",
    subtitle: "Proteksi layar digital",
    image: "/images/lenses/lensa-blueray.webp",
    summary: "Menyaring pantulan sinar biru dari monitor komputer, laptop, dan ponsel agar mata tetap rileks.",
    bestFor: "Pekerja layar dan pengguna perangkat digital berjam-jam.",
  },
  {
    id: "photocromic",
    name: "Photocromic",
    subtitle: "Adaptif cahaya matahari",
    image: "/images/lenses/lensa-photocromic.webp",
    summary: "Bening di dalam ruangan dan otomatis menggelap saat terkena paparan UV di luar ruangan.",
    bestFor: "Pengendara dan aktivitas luar ruangan di bawah terik matahari.",
  },
  {
    id: "bluecromic",
    name: "Bluecromic",
    subtitle: "Blueray + Photocromic",
    image: "/images/lenses/lensa-bluecromic.webp",
    summary: "Memadukan filter sinar biru layar sekaligus transisi gelap otomatis matahari dalam satu lensa.",
    bestFor: "Mobilitas tinggi antara ruang kerja berlayar dan luar ruangan.",
  },
];

export const insuranceReimburse = {
  documents: [
    {
      title: "Menerima resep dokter mata",
      detail:
        "Sudah memiliki resep dari dokter mata atau klinik? Bawa langsung ke Optik Zulfa 2 untuk pembuatan kacamata sekaligus penyiapan berkas reimburse asuransi perusahaan.",
    },
    {
      title: "Kwitansi resmi berstempel",
      detail: "Rincian frame dan lensa disusun rapi sesuai format pengajuan HRD maupun asuransi kantor.",
    },
    {
      title: "Catatan hasil pemeriksaan mata",
      detail: "Belum punya resep dokter? Kami bantu periksa gratis di toko dan melampirkan ukuran minus, plus, silinder, dan PD resmi.",
    },
    {
      title: "Penyesuaian pilihan dengan plafon",
      detail: "Bantu menentukan kombinasi bingkai dan upgrade lensa yang paling optimal dengan plafon perusahaan Anda.",
    },
  ],
  steps: [
    "Pastikan ketentuan plafon dan dokumen reimburse dari HRD atau asuransi perusahaan Anda.",
    "Bawa resep dokter mata yang sudah dimiliki, atau lakukan pemeriksaan mata gratis langsung di Optik Zulfa 2 untuk memilih bingkai serta lensa.",
    "Terima kacamata beserta kwitansi resmi berstempel dan lampiran resep atau catatan hasil pemeriksaan mata.",
    "Ajukan dokumen ke HRD atau portal asuransi kantor untuk proses pencairan.",
  ],
};

export const storeZones = [
  {
    id: "pintu-masuk",
    code: "01",
    title: "Fasad & Pintu Masuk",
    shortLabel: "Pintu Masuk",
    summary:
      "Akses langsung di Jl. KH Mamun Nawawi (Cikarang-Cibarusah) KM03, Sukasari, Serang Baru. Buka setiap hari pukul 09.00 - 21.00 WIB.",
    photo: "/images/store/interior-wide.webp",
    photoAlt: "Ruang pelayanan Optik Zulfa 2 di Sukasari, Serang Baru, Bekasi",
    ctaLabel: "Petunjuk Arah",
    ctaHref: storeInfo.mapsUrl,
    external: true,
    intent: "maps_tour",
  },
  {
    id: "etalase-vertikal",
    code: "02",
    title: "Etalase Samping & Rak 4 Tingkat",
    shortLabel: "Rak 4 Tingkat",
    summary: "Deretan bingkai harian dari siluet kotak klasik hingga model ringan di etalase samping dan menara kaca 4 tingkat.",
    photo: "/images/store/etalase-vertikal.webp",
    photoAlt: "Etalase vertikal 4 level rak di Optik Zulfa 2",
    ctaLabel: "Tes Mata Online",
    ctaHref: "#tes-mata",
    external: false,
    intent: "open_vision_test",
  },
  {
    id: "etalase-utama",
    code: "03",
    title: "Etalase Utama & Cermin Coba",
    shortLabel: "Etalase Utama",
    summary: "Koleksi bingkai unggulan lengkap dengan cermin meja dan dua cermin dinding besar. Paket frame dan lensa mulai Rp150.000.",
    photo: "/images/store/etalase-utama.webp",
    photoAlt: "Etalase utama kaca Optik Zulfa 2 dengan cermin merah",
    ctaLabel: "Tanya Paket",
    ctaHref: quickWhatsApp.promo150,
    external: true,
    intent: "promo_150rb",
  },
  {
    id: "meja-periksa",
    code: "04",
    title: "Meja Periksa & Reimburse PT",
    shortLabel: "Meja Periksa",
    summary: "Pemeriksaan mata gratis dengan papan uji Snellen dan trial lens, serta penyiapan berkas kwitansi reimburse asuransi perusahaan.",
    photo: "/images/store/etalase-samping.webp",
    photoAlt: "Area display lensa dan pilihan bingkai di Optik Zulfa 2",
    ctaLabel: "Konsultasi Reimburse",
    ctaHref: quickWhatsApp.asuransiPt,
    external: true,
    intent: "asuransi_pt",
  },
];

export const faqs = [
  {
    question: "Bagaimana prosedur klaim asuransi perusahaan di Optik Zulfa 2?",
    answer: "Kami mendukung sistem reimburse asuransi perusahaan, baik menggunakan resep dokter mata yang sudah Anda miliki maupun hasil pemeriksaan mata gratis langsung di Optik Zulfa 2. Anda akan menerima kwitansi resmi berstempel dengan rincian frame dan lensa untuk diajukan ke HRD atau asuransi kantor.",
  },
  {
    question: "Paket Rp150.000 mencakup apa saja?",
    answer: "Paket mulai Rp150.000 mencakup bingkai pilihan dan lensa standar bening. Untuk peningkatan ke lensa Blueray, Photocromic, atau Bluecromic, harga menyesuaikan jenis lensa dan resep mata dalam kisaran Rp150.000 hingga Rp500.000.",
  },
  {
    question: "Apakah pemeriksaan mata di toko dikenakan biaya?",
    answer: "Tidak. Pemeriksaan mata tersedia gratis langsung di Optik Zulfa 2 setiap hari pukul 09.00 hingga 21.00 WIB.",
  },
  {
    question: "Bagaimana cara memesan kacamata?",
    answer: "Anda dapat datang langsung ke toko untuk mencoba bingkai dan periksa mata, atau menghubungi kami terlebih dahulu untuk menanyakan stok dan jadwal kunjungan.",
  },
];

export const customerTestimonials = [
  {
    id: "testi-1",
    category: "frame",
    tag: "Kualitas & Layanan",
    quote:
      "Kacamata dari Optik Zulfa 2 kualitasnya premium, pelayanannya excellent, dan harganya worth it. Recommended!",
    customer: "Pelanggan Optik Zulfa 2",
    detail: "Frame kotak klasik · Lensa harian",
    image: "/images/testimonials/pelanggan-1.webp",
    alt: "Pelanggan pria memakai kacamata frame kotak baru di Optik Zulfa 2",
  },
  {
    id: "testi-19",
    category: "frame",
    tag: "Langganan Setia",
    quote:
      "Tiap kali penglihatanku butuh pencerah, yang kuingat Optik Zulfa 2 bukan yang lain. Percayalah langsung cerah mata penglihatanku, suka banget sama Optik Zulfa 2!",
    customer: "Bu Tutun",
    detail: "Frame metal bulat · Lensa harian",
    image: "/images/testimonials/pelanggan-21.webp",
    alt: "Bu Tutun tersenyum memakai kacamata frame metal tipis dari Optik Zulfa 2",
  },
  {
    id: "testi-2",
    category: "bluecromic",
    tag: "Bluecromic Gen.S",
    quote:
      "Fokusnya dapat, model framenya juga oke banget, keren banget dipakai. Kacamata Bluecromic impian saya!",
    customer: "Pelanggan Optik Zulfa 2",
    detail: "Frame tipis · Lensa Bluecromic Gen.S",
    image: "/images/testimonials/pelanggan-20.webp",
    alt: "Pelanggan jaket bomber memakai kacamata Bluecromic Gen.S di depan rak 4 tingkat Optik Zulfa 2",
  },
  {
    id: "testi-3",
    category: "bluecromic",
    tag: "Lensa Bluecromic",
    quote:
      "Nyaman dipakai kerja, fokus, dan tetap keren di luar maupun di dalam ruangan dengan lensa Bluecromic.",
    customer: "Pelanggan Karyawan",
    detail: "Lensa Bluecromic adaptif cahaya",
    image: "/images/testimonials/pelanggan-10.webp",
    alt: "Pelanggan tersenyum mencoba kacamata lensa Bluecromic di depan cermin merah Optik Zulfa 2",
  },
  {
    id: "testi-4",
    category: "bluecromic",
    tag: "Lensa Bluecromic",
    quote:
      "Lensa Bluecromic membuat penglihatan jernih dan mata terasa lebih terlindungi dari sinar matahari maupun layar HP dan laptop.",
    customer: "Pelanggan Optik Zulfa 2",
    detail: "Frame bulat ringan · Bluecromic",
    image: "/images/testimonials/pelanggan-2.webp",
    alt: "Pelanggan wanita mengenakan kacamata Bluecromic di depan rak 4 tingkat Optik Zulfa 2",
  },
  {
    id: "testi-5",
    category: "klaim",
    tag: "Progresive Drive Time",
    quote:
      "Kacamata Progresive Drive Time nyaman dipakai melihat jauh maupun dekat, pandangan terasa lebih terang dan percaya diri.",
    customer: "Pelanggan Karyawan",
    detail: "Lensa Progresive Drive Time",
    image: "/images/testimonials/pelanggan-17.webp",
    alt: "Pelanggan tersenyum mengenakan kacamata lensa progresif di Optik Zulfa 2",
  },
  {
    id: "testi-6",
    category: "frame",
    tag: "Pelanggan Langganan",
    quote:
      "Langganan memilih frame kacamata di Optik Zulfa 2. Pilihan modelnya banyak dan bisa langsung dicoba di tempat.",
    customer: "Bp. Sri Marjoko · KSB",
    detail: "Pelanggan langganan frame Optik Zulfa 2",
    image: "/images/testimonials/pelanggan-11.webp",
    alt: "Bapak Sri Marjoko berpose dengan beberapa pilihan bingkai di meja etalase Optik Zulfa 2",
  },
  {
    id: "testi-7",
    category: "klaim",
    tag: "Klaim PT & Pesanan",
    quote:
      "Pesan beberapa kacamata sekaligus lengkap dengan catatan hasil periksa mata dan kotak resmi Optik Zulfa 2.",
    customer: "Pelanggan Pesanan Kolektif",
    detail: "Hasil refraksi · Kotak resmi Optik Zulfa 2",
    image: "/images/testimonials/pelanggan-3.webp",
    alt: "Pelanggan dengan empat pasang kacamata dan lembar hasil periksa mata di Optik Zulfa 2",
  },
  {
    id: "testi-8",
    category: "klaim",
    tag: "Klaim PT & Resep",
    quote:
      "Melayani pemesanan pribadi, resep dokter, hingga kelengkapan berkas klaim asuransi perusahaan dengan rapi.",
    customer: "Pelanggan Karyawan",
    detail: "Frame tortoise bulat · Reimburse PT",
    image: "/images/testimonials/pelanggan-4.webp",
    alt: "Pelanggan pria berjaket denim memakai kacamata frame bulat di Optik Zulfa 2",
  },
  {
    id: "testi-9",
    category: "bluecromic",
    tag: "Langganan Serang Baru",
    quote:
      "Pilihan bingkai di etalase lengkap dan nyaman dicoba langsung sebelum lensa Bluecromic dipasang.",
    customer: "Pelanggan Serang Baru",
    detail: "Frame harian · Lensa Bluecromic",
    image: "/images/testimonials/pelanggan-5.webp",
    alt: "Pelanggan dari Serang Baru mencoba pilihan frame di Optik Zulfa 2",
  },
  {
    id: "testi-10",
    category: "bluecromic",
    tag: "Lensa BCL Glowing",
    quote:
      "Lensa BCL terasa ringan dan jernih dipakai aktivitas harian bersama keluarga.",
    customer: "Pelanggan Optik Zulfa 2",
    detail: "Frame bulat tipis · Lensa BCL",
    image: "/images/testimonials/pelanggan-18.webp",
    alt: "Pelanggan ibu dan anak memakai kacamata baru di Optik Zulfa 2",
  },
  {
    id: "testi-11",
    category: "klaim",
    tag: "Progresive Tranaktiv",
    quote:
      "Koleksi kacamata rapi dan berkelas, lensa progresifnya nyaman bikin lebih percaya diri saat bekerja.",
    customer: "Pelanggan Karyawan",
    detail: "Lensa Progresive Tranaktiv BCL",
    image: "/images/testimonials/pelanggan-13.webp",
    alt: "Pelanggan mengenakan kacamata lensa progresif di Optik Zulfa 2",
  },
  {
    id: "testi-12",
    category: "klaim",
    tag: "Pesanan Karyawan",
    quote:
      "Pelayanan ramah dan hasil pemasangan lensa presisi, langsung pas saat dicoba di toko.",
    customer: "Pelanggan Karyawan",
    detail: "4 pasang pesanan kacamata resmi",
    image: "/images/testimonials/pelanggan-14.webp",
    alt: "Pelanggan karyawan berpose dengan empat kotak kacamata resmi Optik Zulfa 2",
  },
  {
    id: "testi-13",
    category: "klaim",
    tag: "Kacamata Kerja",
    quote:
      "Cek mata gratisnya teliti, pilihan bingkai kerja banyak, dan berkas klaim kantor dibantu sampai beres.",
    customer: "Pelanggan Karyawan",
    detail: "Frame kotak kerja · Lensa Blueray",
    image: "/images/testimonials/pelanggan-15.webp",
    alt: "Pelanggan karyawan mengenakan kacamata lensa anti sinar biru di Optik Zulfa 2",
  },
  {
    id: "testi-14",
    category: "frame",
    tag: "Frame Bulat Ringan",
    quote:
      "Model frame tipis dan ringan, nyaman dipakai seharian tanpa membuat hidung pegal.",
    customer: "Pelanggan KSB",
    detail: "Frame metal bulat · Lensa harian",
    image: "/images/testimonials/pelanggan-16.webp",
    alt: "Pelanggan tersenyum mengenakan bingkai bulat metal tipis di Optik Zulfa 2",
  },
  {
    id: "testi-15",
    category: "frame",
    tag: "Frame Kasual",
    quote:
      "Pilihan warna bingkainya kekinian, enak konsultasi langsung menyesuaikan bentuk wajah.",
    customer: "Pelanggan Optik Zulfa 2",
    detail: "Frame transparan peach · Lensa bening",
    image: "/images/testimonials/pelanggan-12.webp",
    alt: "Pelanggan memakai kacamata frame transparan hangat di Optik Zulfa 2",
  },
  {
    id: "testi-16",
    category: "klaim",
    tag: "Pesanan Keluarga",
    quote:
      "Bisa sekalian pesan beberapa pasang untuk kebutuhan kerja dan cadangan, semuanya dicek ulang sebelum pulang.",
    customer: "Pelanggan Optik Zulfa 2",
    detail: "5 pasang kacamata · Kotak resmi",
    image: "/images/testimonials/pelanggan-6.webp",
    alt: "Pelanggan dengan lima pasang pesanan kacamata di Optik Zulfa 2",
  },
  {
    id: "testi-17",
    category: "klaim",
    tag: "Frame Semi-Rimless",
    quote:
      "Bingkai setengah frame terasa sangat ringan untuk kerja harian dan pandangannya tajam.",
    customer: "Pelanggan Karyawan",
    detail: "Frame semi-rimless · Lensa kerja",
    image: "/images/testimonials/pelanggan-7.webp",
    alt: "Pelanggan mengenakan kacamata semi-rimless baru di Optik Zulfa 2",
  },
  {
    id: "testi-18",
    category: "frame",
    tag: "Frame Harian",
    quote:
      "Tempatnya nyaman untuk coba beberapa bingkai sekaligus sampai benar-benar cocok.",
    customer: "Pelanggan Optik Zulfa 2",
    detail: "Frame bulat metal · Lensa harian",
    image: "/images/testimonials/pelanggan-8.webp",
    alt: "Pelanggan wanita mencoba frame metal tipis di Optik Zulfa 2",
  },
];

export const customerVideos = [
  {
    id: "vid-1",
    title: "Fitting kacamata langsung di depan cermin",
    caption: "Pelanggan mencoba kecocokan bingkai dan kejernihan lensa langsung di toko.",
    src: "/videos/testimoni-1.mp4",
    poster: "/images/testimonials/video-poster-1.webp",
  },
  {
    id: "vid-2",
    title: "Kesan pelanggan setelah periksa & ambil pesanan",
    caption: "Ulasan langsung pelanggan setelah fitting kacamata baru di Optik Zulfa 2.",
    src: "/videos/testimoni-2.mp4",
    poster: "/images/testimonials/video-poster-2.webp",
  },
];
