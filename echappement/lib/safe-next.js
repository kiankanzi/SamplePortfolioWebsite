// Only follow ?next= to a path on this site: never to another origin ("//evil", "https://…", "/\evil").
export function safeNext(value, fallback = "/account") {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.startsWith("/login") || value.startsWith("/register")) return fallback;
  return value.slice(0, 500);
}
