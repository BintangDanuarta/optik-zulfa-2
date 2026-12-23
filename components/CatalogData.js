import { getProducts } from "../lib/catalog";
import Catalog from "./Catalog";
import { Suspense } from "react";

async function DynamicCatalog({ fullPage }) {
  const products = await getProducts();
  return <Catalog fullPage={fullPage} products={products} />;
}

export default function CatalogData({ fullPage = false }) {
  return <Suspense fallback={<section className="section">Memuat katalog…</section>}><DynamicCatalog fullPage={fullPage} /></Suspense>;
}