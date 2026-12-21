// Where to send someone after signing in. Only our own pages are allowed:
// "/account" is fine, but "//evil.com" or "https://evil.com" fall back to "/".
// This prevents an "open redirect" (a link that bounces users to another site).
export function safeNext(value) {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/")) return "/";
  if (value.startsWith("//") || value.startsWith("/\\")) return "/";
  return value;
}
