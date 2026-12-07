import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const unlockPath = "/unlock";
export const sessionCookie = "portfolio_access";
export const sessionSeconds = 60 * 60 * 24 * 7;

export const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export function getPortfolioPassword() {
  const password = process.env.PORTFOLIO_PASSWORD;
  return password && password.length >= 20 && password.length <= 256 ? password : null;
}

export function passwordMatches(input: string, password: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(input), digest(password));
}

function signExpiry(expiry: string, password: string) {
  return createHmac("sha256", password)
    .update("katexu-portfolio-session-v1:" + expiry)
    .digest();
}

export function createPortfolioSession(password: string) {
  const expiry = String(Math.floor(Date.now() / 1000) + sessionSeconds);
  return expiry + "." + signExpiry(expiry, password).toString("base64url");
}

export function hasPortfolioSession(token: string | undefined, password: string) {
  if (!token) return false;
  const match = /^(\d{10})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  return timingSafeEqual(Buffer.from(match[2], "base64url"), signExpiry(match[1], password));
}

export function safePortfolioPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\x00-\x1f\x7f]/.test(value)) {
    return "/";
  }

  const url = new URL(value, "https://portfolio.invalid");
  if (url.origin !== "https://portfolio.invalid" || url.pathname.startsWith("//") ||
      url.pathname === unlockPath || url.pathname === unlockPath + "/") {
    return "/";
  }
  return url.pathname + url.search;
}
