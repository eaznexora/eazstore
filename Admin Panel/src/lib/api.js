export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export const ADMIN_BASE_PATH = "/admin";
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api$/, "");
export const STOREFRONT_URL = (
  process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000/coco-n-curry"
).replace(/\/+$/, "");
export const TOKEN_STORAGE_KEY = "eaz_admin_token";

export function adminAssetPath(path) {
  if (!path || typeof path !== "string") return path;
  const trimmed = path.trim();
  if (
    !trimmed ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith(`${ADMIN_BASE_PATH}/`)
  ) {
    return trimmed;
  }
  return trimmed.startsWith("/") ? `${ADMIN_BASE_PATH}${trimmed}` : trimmed;
}

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

export function clearStoredToken() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

const DISH_PLACEHOLDER_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120' fill='none'><rect width='120' height='120' rx='18' fill='#EDF2EE'/><circle cx='60' cy='60' r='34' fill='#FFFFFF' stroke='#B8CBC0' stroke-width='3'/><circle cx='60' cy='60' r='22' fill='#F7FAF8' stroke='#D7E4DC' stroke-width='2'/><path d='M48 53C52 47 68 47 72 53C74 56 71 66 60 66C49 66 46 56 48 53Z' fill='#568469' opacity='0.35'/><circle cx='60' cy='58' r='5' fill='#32433B' opacity='0.55'/></svg>";

export const DISH_PLACEHOLDER_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  DISH_PLACEHOLDER_SVG
)}`;

const ADMIN_LOCAL_IMAGE_PATHS = new Set([
  "/images/dinner.png",
  "/images/logo.png",
  "/images/logo-text.png",
  "/images/logo-circle.png",
  "/images/meal-breakfast.jpg",
  "/images/meal-dinner.jpg",
  "/images/meal-lunch.jpg",
  "/images/meal-snacks.jpg",
  "/images/snacks.png",
  "/images/test dish.png",
]);

export function resolveImageUrl(url, fallback = DISH_PLACEHOLDER_DATA_URI) {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith(`${ADMIN_BASE_PATH}/`)) {
    return trimmed;
  }
  if (trimmed.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN}${trimmed}`;
  }
  if (
    trimmed.startsWith("/icons/") ||
    trimmed.startsWith("/nav pill/") ||
    ADMIN_LOCAL_IMAGE_PATHS.has(trimmed)
  ) {
    return adminAssetPath(trimmed);
  }
  if (trimmed.startsWith("/images/")) {
    return `${STOREFRONT_URL}${trimmed}`;
  }
  return fallback;
}

/**
 * Wrapper around fetch for the Express backend API.
 */
export async function apiFetch(endpoint, options = {}) {
  const { skipAuthRedirect = false, headers: customHeaders = {}, ...rest } = options;
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${path}`;

  const token = getStoredToken();
  const isFormData =
    typeof FormData !== "undefined" && rest.body instanceof FormData;

  const headers = {
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...customHeaders,
  };

  const response = await fetch(url, {
    ...rest,
    headers,
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && !skipAuthRedirect && typeof window !== "undefined") {
      clearStoredToken();
      const loginPath = `${ADMIN_BASE_PATH}/login`;
      if (
        !window.location.pathname.startsWith(loginPath) &&
        !window.location.pathname.startsWith("/login")
      ) {
        window.location.href = loginPath;
      }
    }
    const err = new Error(data?.error || data?.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}
