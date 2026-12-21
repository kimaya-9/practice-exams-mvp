// Where to send someone after signing in. Only our own pages are allowed:
// "/account" is fine, but "//evil.com" or "https://evil.com" fall back to "/".
// This prevents an "open redirect" (a link that bounces users to another site).
const BASE = "http://preppilot.invalid";

export function safeNext(value) {
  if (typeof value !== "string") return "/";
  // Browsers silently drop tabs and line breaks in URLs, so "/\t/evil.com"
  // would become "//evil.com". Refuse control characters and backslashes outright.
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";

  // Last check: read it the way a browser would and make sure it stays on our site.
  let url;
  try {
    url = new URL(value, BASE);
  } catch {
    return "/";
  }
  if (url.origin !== BASE) return "/";

  // Reading it can tidy "/a/..//evil.com" into "//evil.com", which a browser
  // would treat as another site. Check the tidied path again.
  const path = url.pathname + url.search + url.hash;
  if (path.startsWith("//")) return "/";
  return path;
}
