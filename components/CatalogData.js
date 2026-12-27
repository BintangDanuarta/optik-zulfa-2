import { Suspense } from "react";
import { getProducts } from "../lib/catalog";
import Catalog from "./Catalog";

async function DynamicCatalog({ fullPage }) {
  let products = null;
  try {
    products = await getProducts();
  } catch {
    products = null;
  }

  if (!products) {
    return (
      <section id="koleksi" className="catalog-section" aria-labelledby="catalog-error-heading">
        <div className="container">
          <div className="state-box" role="alert">
            <h2 id="catalog-error-heading">Katalog sedang tidak dapat dimuat</h2>
            <p>Silakan muat ulang halaman atau hubungi langsung WhatsApp Optik Zulfa 2 di 0813-8094-4094.</p>
          </div>
        </div>
      </section>
    );
  }

  return <Catalog fullPage={fullPage} products={products} />;
}

export default function CatalogData({ fullPage = false }) {
  return (
    <Suspense
      fallback={
        <section id="koleksi" className="catalog-section" aria-busy="true">
          <div className="container">
            <div className="state-box">
              <p>Memuat katalog koleksi Optik Zulfa 2...</p>
            </div>
          </div>
        </section>
      }
    >
      <DynamicCatalog fullPage={fullPage} />
    </Suspense>
  );
}
