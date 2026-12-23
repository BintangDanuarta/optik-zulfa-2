import { brands } from "../data/brands";

export default function EyewearBrands() {
  return (
    <section id="brand" className="section eyewear-brands" aria-labelledby="brands-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">BRAND KACAMATA</p>
          <h2 id="brands-heading">Nama-nama<br /><em>di dunia kacamata.</em></h2>
        </div>
          <p>Brand kacamata pilihan Optik Zulfa 2.</p>
      </div>
      <ul className="brand-list">
        {brands.map((brand) => <li key={brand}><span>{brand}</span></li>)}
      </ul>
      <p className="brands-note">Untuk ketersediaan koleksi per brand, silakan hubungi toko.</p>
    </section>
  );
}