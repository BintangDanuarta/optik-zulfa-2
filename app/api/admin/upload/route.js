import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { adminCookieName, verifySession } from "../../../../lib/admin-auth";

export async function POST(request) {
  if (!verifySession((await cookies()).get(adminCookieName)?.value || "")) return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  const form = await request.formData();
  const image = form.get("image");
  if (!image || typeof image.arrayBuffer !== "function" || image.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Pilih gambar maksimal 5 MB." }, { status: 400 });
  const types = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
  const ext = types[image.type];
  if (!ext) return NextResponse.json({ error: "Format yang didukung: JPG, PNG, WebP, AVIF." }, { status: 400 });
  const directory = path.resolve(process.env.CATALOG_DATA_DIR || "storage", "uploads");
  await mkdir(directory, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(directory, name), Buffer.from(await image.arrayBuffer()), { flag: "wx", mode: 0o644 });
  return NextResponse.json({ image: `/uploads/${name}` });
}