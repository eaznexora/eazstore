import { assetPath } from "@/utils/assetPath";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api$/, "");

export const STORE_SLUG = process.env.NEXT_PUBLIC_STORE_SLUG || "coco-n-curry";

/**
 * Resolves dish, category, banner, and uploaded asset URLs safely.
 */
export function resolveStoreImage(
  url?: string | null,
  fallback = "/images/chicken-biryani.jpg"
): string {
  if (!url) return assetPath(fallback);
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("blob:") ||
    url.startsWith("data:")
  ) {
    return url;
  }
  if (url.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return assetPath(url);
}

/**
 * Fetches from the Express backend API, automatically appending `store=<STORE_SLUG>`.
 */
export async function storeFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const hasStoreParam = /([?&])store=/.test(normalizedPath);
  const separator = normalizedPath.includes("?") ? "&" : "?";
  const fullPath = hasStoreParam
    ? normalizedPath
    : `${normalizedPath}${separator}store=${encodeURIComponent(STORE_SLUG)}`;

  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const response = await fetch(`${API_BASE_URL}${fullPath}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(
      (data as { error?: string; message?: string })?.error ||
        (data as { message?: string })?.message ||
        `Request failed (${response.status})`
    ) as Error & { status?: number; data?: unknown };
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data as T;
}
