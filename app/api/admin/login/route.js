import { NextResponse } from "next/server";
import {
  adminCookieName,
  checkLoginRateLimit,
  clearLoginFailures,
  createSession,
  getClientIp,
  isSameOrigin,
  recordLoginFailure,
  validPassword,
} from "../../../../lib/admin-auth";

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Permintaan lintas asal ditolak." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan gagal. Coba lagi beberapa menit lagi." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || typeof body.password !== "string") {
    return NextResponse.json({ error: "Format kata sandi tidak valid." }, { status: 400 });
  }

  if (!validPassword(body.password)) {
    recordLoginFailure(ip);
    return NextResponse.json({ error: "Kata sandi salah." }, { status: 401 });
  }

  clearLoginFailures(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 8 * 60 * 60,
  });
  return response;
}
