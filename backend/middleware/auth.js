import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { ApiError, asyncHandler } from "../utils/helpers.js";

function parseCookieToken(cookieHeader, cookieName) {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === cookieName) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

/**
 * Verifies JWT from Authorization Bearer header or `eaz_admin_token` HTTP-only cookie.
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else {
    token = parseCookieToken(req.headers.cookie, "eaz_admin_token");
  }

  if (!token) {
    throw new ApiError(401, "Authentication required. Please log in.");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired authentication token.");
  }

  const admin = await Admin.findById(decoded.id).select("-passwordHash");
  if (!admin || !admin.isActive) {
    throw new ApiError(401, "Admin account is inactive or no longer exists.");
  }

  req.admin = admin;
  next();
});

/**
 * Restricts route access to specific admin roles.
 * Treats "super_admin" and "master" identically as master-level access.
 */
export function authorize(...roles) {
  const expandedRoles = new Set(roles);
  if (expandedRoles.has("master") || expandedRoles.has("super_admin")) {
    expandedRoles.add("master");
    expandedRoles.add("super_admin");
  }

  return (req, res, next) => {
    if (!req.admin || !expandedRoles.has(req.admin.role)) {
      return next(
        new ApiError(
          403,
          `Access denied. Requires one of roles: ${roles.join(", ")}.`
        )
      );
    }
    return next();
  };
}
