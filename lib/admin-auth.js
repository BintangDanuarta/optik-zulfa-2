import { createHmac, timingSafeEqual } from "node:crypto";

const cookieName = "oz_admin";
function secret() {
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) throw new Error("Admin environment is not configured");
  return process.env.ADMIN_SESSION_SECRET;
}
function signature(value) { return createHmac("sha256", secret()).update(value).digest("base64url"); }

export function validPassword(password) {
  const expected = Buffer.from(process.env.ADMIN_PASSWORD || "");
  const supplied = Buffer.from(password || "");
  return expected.length > 0 && expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

export function createSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000 })).toString("base64url");
  return `${payload}.${signature(payload)}`;
}

export function verifySession(token) {
  try {
    const [payload, sig] = token.split(".");
    const expected = Buffer.from(signature(payload));
    const actual = Buffer.from(sig);
    return expected.length === actual.length && timingSafeEqual(expected, actual) && JSON.parse(Buffer.from(payload, "base64url")).exp > Date.now();
  } catch { return false; }
}

export const adminCookieName = cookieName;