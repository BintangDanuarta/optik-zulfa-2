import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const mime = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

export async function GET(_request, { params }) {
  const { filename } = await params;
  if (!/^[a-f0-9-]+\.(jpg|png|webp|avif)$/.test(filename)) return new NextResponse("Not found", { status: 404 });
  try {
    const file = path.resolve(/*turbopackIgnore: true*/ process.env.CATALOG_DATA_DIR || "storage", "uploads", filename);
    const body = await readFile(file);
    return new NextResponse(body, { headers: { "Content-Type": mime[filename.split(".").pop()], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
  } catch { return new NextResponse("Not found", { status: 404 }); }
}