import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const cookieName = "oz_admin";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 8;
const MAX_TRACKED_IPS = 2000;
const loginFailures = new Map();

function secret() {
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
    throw new Error("Admin environment is not configured");
  }
  return process.env.ADMIN_SESSION_SECRET;
}

function sha256Digest(value) {
  return createHash("sha256").update(value).digest();
}

function signature(value) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function validPassword(password) {
  if (typeof password !== "string" || password.length === 0 || password.length > 256) {
    return false;
  }
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return false;
  // Compare fixed-length SHA-256 digests to avoid leaking password length via timing
  return timingSafeEqual(sha256Digest(expected), sha256Digest(password));
}

export function createSession() {
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000 })
  ).toString("base64url");
  return `${payload}.${signature(payload)}`;
}

export function verifySession(token) {
  try {
    if (typeof token !== "string" || token.length < 10 || token.length > 512) return false;
    const parts = token.split(".");
    if (parts.length !== 2) return false;
    const [payload, sig] = parts;
    if (!payload || !sig) return false;
    const expected = Buffer.from(signature(payload));
    const actual = Buffer.from(sig);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof parsed?.exp === "number" && Number.isFinite(parsed.exp) && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function getClientIp(request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    // Prefer the rightmost proxy-appended hop rather than spoofable leftmost value
    if (parts.length > 0) return parts[parts.length - 1].slice(0, 64);
  }
  return "unknown";
}

export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const hostHeader = (
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      ""
    )
      .split(",")[0]
      .trim()
      .toLowerCase();
    if (hostHeader && originHost === hostHeader) return true;
    const configuredSite = process.env.NEXT_PUBLIC_SITE_URL;
    if (configuredSite && originHost === new URL(configuredSite).host.toLowerCase()) return true;
    return false;
  } catch {
    return false;
  }
}

export function checkLoginRateLimit(ip) {
  const now = Date.now();
  const entry = loginFailures.get(ip);
  if (!entry) return { allowed: true, retryAfterSec: 0 };
  if (now > entry.resetAt) {
    loginFailures.delete(ip);
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= LOGIN_MAX_FAILURES) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginFailure(ip) {
  const now = Date.now();
  if (loginFailures.size >= MAX_TRACKED_IPS) {
    for (const [key, val] of loginFailures) {
      if (now > val.resetAt) loginFailures.delete(key);
    }
    if (loginFailures.size >= MAX_TRACKED_IPS) {
      const oldestKey = loginFailures.keys().next().value;
      if (oldestKey) loginFailures.delete(oldestKey);
    }
  }
  const existing = loginFailures.get(ip);
  if (!existing || now > existing.resetAt) {
    loginFailures.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

export function clearLoginFailures(ip) {
  loginFailures.delete(ip);
}

export const adminCookieName = cookieName;
