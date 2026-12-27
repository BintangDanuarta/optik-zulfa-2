import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { adminCookieName, isSameOrigin, verifySession } from "../../../../lib/admin-auth";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const AVIF_BRANDS = new Set(["avif", "avis", "mif1", "msf1"]);

function detectImageExtFromBytes(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpg";
  }
  if (buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return "png";
  }
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (AVIF_BRANDS.has(brand)) return "avif";
  }
  return null;
}

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Permintaan lintas asal ditolak." }, { status: 403 });
  }
  if (!verifySession((await cookies()).get(adminCookieName)?.value || "")) {
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Format unggahan tidak valid." }, { status: 400 });
  }

  const image = form.get("image");
  if (
    !image ||
    typeof image.arrayBuffer !== "function" ||
    image.size <= 0 ||
    image.size > MAX_UPLOAD_BYTES
  ) {
    return NextResponse.json({ error: "Pilih file gambar valid maksimal 5 MB." }, { status: 400 });
  }

  const declaredExt = ALLOWED_MIME_TO_EXT[image.type];
  if (!declaredExt) {
    return NextResponse.json(
      { error: "Format yang didukung: JPG, PNG, WebP, AVIF." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await image.arrayBuffer());
  const detectedExt = detectImageExtFromBytes(buffer);
  if (!detectedExt || detectedExt !== declaredExt) {
    return NextResponse.json(
      { error: "Isi file tidak sesuai format gambar JPG, PNG, WebP, atau AVIF yang sah." },
      { status: 400 }
    );
  }

  const directory = path.resolve(/*turbopackIgnore: true*/ process.env.CATALOG_DATA_DIR || "storage", "uploads");
  await mkdir(directory, { recursive: true });
  const name = `${randomUUID()}.${detectedExt}`;
  await writeFile(path.join(directory, name), buffer, { flag: "wx", mode: 0o644 });
  return NextResponse.json({ image: `/uploads/${name}` });
}
