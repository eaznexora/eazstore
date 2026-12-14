export const BASE_PATH = "/coco-n-curry";

/**
 * Prefixes local `/images/...` or `/icons/...` public asset paths with `/coco-n-curry`
 * so static export works seamlessly when hosted under `www.eazstore.online/coco-n-curry`.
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
