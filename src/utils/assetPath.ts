export const BASE_PATH = "/qissa";

/**
 * Prefixes local `/images/...` or `/icons/...` public asset paths with `/qissa`
 * so static export works seamlessly when hosted under `www.eazstore.online/qissa`.
 */
export function assetPath(path: string): string {
  if (!path) return path;
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:") ||
    path.startsWith("blob:") ||
    path.startsWith(`${BASE_PATH}/`)
  ) {
    return path;
  }
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
