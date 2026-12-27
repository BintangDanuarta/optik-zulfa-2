import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getClientIp, isSameOrigin } from "../../../lib/admin-auth";
import { recordSiteEvent } from "../../../lib/site-store";

const BOT_PATTERN = /bot|crawler|spider|headless|lighthouse|pingdom|uptime/i;
const VISIT_WINDOW_MS = 60 * 1000;
const VISIT_MAX_PER_MIN = 30;
const MAX_TRACKED_VISIT_IPS = 3000;
const visitRateMap = new Map();

function allowVisitEvent(ip) {
  const now = Date.now();
  if (visitRateMap.size >= MAX_TRACKED_VISIT_IPS) {
    for (const [k, v] of visitRateMap) {
      if (now > v.resetAt) visitRateMap.delete(k);
    }
    if (visitRateMap.size >= MAX_TRACKED_VISIT_IPS) {
      const oldest = visitRateMap.keys().next().value;
      if (oldest) visitRateMap.delete(oldest);
    }
  }

  const existing = visitRateMap.get(ip);
  if (!existing || now > existing.resetAt) {
    visitRateMap.set(ip, { count: 1, resetAt: now + VISIT_WINDOW_MS });
    return true;
  }
  if (existing.count >= VISIT_MAX_PER_MIN) return false;
  existing.count += 1;
  return true;
}

export async function POST(request) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json({ ok: false }, { status: 403 });
    }

    const ua = request.headers.get("user-agent") || "";
    if (BOT_PATTERN.test(ua)) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const ip = getClientIp(request);
    if (!allowVisitEvent(ip)) {
      return NextResponse.json({ ok: true, throttled: true }, { status: 429 });
    }

    let body = {};
    try {
      const parsed = await request.json();
      body = parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      body = {};
    }

    const type = body.type === "whatsapp" ? "whatsapp" : "pageview";
    const rawPath = typeof body.path === "string" ? body.path : "/";
    if (rawPath.startsWith("/admin") || rawPath.startsWith("/api")) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const daySalt = new Date().toISOString().slice(0, 10);
    const visitorHash = createHash("sha256")
      .update(`${daySalt}|${ip}|${ua.slice(0, 80)}`)
      .digest("hex")
      .slice(0, 12);

    recordSiteEvent({ type, pathname: rawPath, visitorHash });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
