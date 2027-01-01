export function ownerNext(value: unknown): string | null {
  if (typeof value !== "string" || value.trim() !== value || /[\\\p{Cc}]/u.test(value)) return null;
  const [path] = value.split(/[?#]/, 1);
  if (!/^\/owner(?:\/|$)/.test(path) || path.includes("//")) return null;

  try {
    const segments = path.split("/").map(decodeURIComponent);
    if (segments[2]?.toLowerCase() === "auth") return null;
    if (segments.some((segment) => /[/\\%\p{Cc}]/u.test(segment) || segment === "." || segment === "..")) return null;
    return value;
  } catch {
    return null;
  }
}
