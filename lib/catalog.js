import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { products as initialProducts } from "../data/products";

const file = path.resolve(/*turbopackIgnore: true*/ process.env.CATALOG_DATA_DIR || "storage", "catalog.json");

let saveQueue = Promise.resolve();

export async function getProducts() {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return initialProducts;
  }
}

export function saveProducts(products) {
  saveQueue = saveQueue
    .catch(() => undefined)
    .then(async () => {
      await mkdir(path.dirname(file), { recursive: true });
      const temp = `${file}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}.tmp`;
      await writeFile(temp, JSON.stringify(products, null, 2), { mode: 0o600 });
      await rename(temp, file);
    });
  return saveQueue;
}
