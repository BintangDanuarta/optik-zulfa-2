import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { products as initialProducts } from "../data/products";

const file = path.resolve(process.env.CATALOG_DATA_DIR || "storage", "catalog.json");

export async function getProducts() {
  try { return JSON.parse(await readFile(file, "utf8")); }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    return initialProducts;
  }
}

export async function saveProducts(products) {
  await mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(products, null, 2), { mode: 0o600 });
  const { rename } = await import("node:fs/promises");
  await rename(temp, file);
}