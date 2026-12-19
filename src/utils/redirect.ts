export function getSafeNextPath(
  next: string | undefined,
  fallback = "/",
): string {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\")
  ) {
    return fallback;
  }

  return next;
}

export function buildLoginHref(next?: string): string {
  const safeNext = getSafeNextPath(next, "");

  return safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : "/login";
}