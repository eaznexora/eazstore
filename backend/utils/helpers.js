/**
 * Custom HTTP error class for predictable JSON responses in errorHandler.
 */
export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Wraps async Express route handlers so rejected promises forward to errorHandler.
 */
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/**
 * Resolves storeSlug from query parameter (?store=...) on public routes.
 */
export function getPublicStoreSlug(req) {
  const raw = req.query?.store;
  if (typeof raw === "string" && raw.trim()) {
    return raw.trim().toLowerCase();
  }
  return "coco-n-curry";
}

/**
 * Resolves storeSlug from authenticated admin user on protected routes.
 */
export function getAdminStoreSlug(req) {
  return req.admin?.storeSlug || "coco-n-curry";
}

/**
 * Normalizes a phone number into canonical digits for consistent customer lookup.
 * For UAE numbers (+971 / 05x / 5x), normalizes to 971XXXXXXXXX.
 */
export function normalizePhone(rawPhone) {
  const digits = String(rawPhone || "").replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (digits.startsWith("00971")) {
    return digits.slice(2);
  }
  if (digits.startsWith("971")) {
    return digits;
  }
  if (digits.startsWith("0") && digits.length >= 9) {
    return `971${digits.slice(1)}`;
  }
  if (digits.startsWith("5") && digits.length === 9) {
    return `971${digits}`;
  }
  return digits;
}

/**
 * Generates a URL-safe slug and ensures uniqueness within a store.
 */
export async function generateUniqueSlug(Model, storeSlug, text, excludeId = null) {
  const base =
    String(text || "")
      .toLowerCase()
      .trim()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `item-${Date.now()}`;

  let candidate = base;
  let suffix = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = { storeSlug, slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const exists = await Model.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}
