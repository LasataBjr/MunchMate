
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const API_ORIGIN = new URL(
  API_BASE_URL,
  window.location.origin,
).origin;

export function getImageUrl(
  path: string | null | undefined,
): string | null {
  if (!path) return null;

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return new URL(
    path.startsWith("/") ? path : `/${path}`,
    API_ORIGIN,
  ).toString();
}
