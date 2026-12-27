import { NextResponse } from "next/server";
import { adminCookieName, isSameOrigin } from "../../../../lib/admin-auth";

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Permintaan lintas asal ditolak." }, { status: 403 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
