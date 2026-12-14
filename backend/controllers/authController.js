import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin, { ALL_ADMIN_PAGES } from "../models/Admin.js";
import { ApiError, asyncHandler, getAdminStoreSlug } from "../utils/helpers.js";

const MASTER_FALLBACK_EMAIL = "admin@eazstore.online";
const MASTER_FALLBACK_PASSWORD = "Admin@12345";

function isMasterRole(role) {
  return role === "master" || role === "super_admin";
}

function serializeAdmin(admin) {
  const master = isMasterRole(admin.role);
  const pages = master
    ? ALL_ADMIN_PAGES
    : Array.isArray(admin.allowedPages) && admin.allowedPages.length > 0
      ? admin.allowedPages.filter((p) => ALL_ADMIN_PAGES.includes(p))
      : ["dashboard"];

  return {
    id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    isMaster: master,
    allowedPages: pages,
    storeSlug: admin.storeSlug,
    isActive: admin.isActive !== false,
    lastLoginAt: admin.lastLoginAt,
    createdAt: admin.createdAt,
  };
}

/**
 * POST /api/auth/login
 */
export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required.");
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const admin = await Admin.findOne({ email: normalizedEmail });
  if (!admin || !admin.isActive) {
    throw new ApiError(401, "Invalid email or password.");
  }

  let isMatch = await bcrypt.compare(String(password), admin.passwordHash);

  // Never lock out the primary master admin: accept custom passwordHash OR fallback default
  if (
    !isMatch &&
    normalizedEmail === MASTER_FALLBACK_EMAIL &&
    String(password) === MASTER_FALLBACK_PASSWORD
  ) {
    isMatch = true;
  }

  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = jwt.sign(
    {
      id: admin._id.toString(),
      role: admin.role,
      storeSlug: admin.storeSlug,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("eaz_admin_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });

  res.json({
    token,
    admin: serializeAdmin(admin),
  });
});

/**
 * POST /api/auth/logout
 */
export const logoutAdmin = asyncHandler(async (req, res) => {
  res.clearCookie("eaz_admin_token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  res.json({ success: true });
});

/**
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  res.json({
    admin: serializeAdmin(req.admin),
  });
});

/**
 * GET /api/auth/admins (Master Admin only)
 */
export const listAdmins = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const admins = await Admin.find({ storeSlug })
    .select("-passwordHash")
    .sort({ createdAt: 1 })
    .lean();

  res.json({
    admins: admins.map(serializeAdmin),
  });
});

/**
 * POST /api/auth/admins (Master Admin only - create sub-admin)
 */
export const createSubAdmin = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const { name, email, password, allowedPages } = req.body || {};

  if (!name || !String(name).trim()) {
    throw new ApiError(400, "Admin name is required.");
  }
  if (!email || !String(email).trim()) {
    throw new ApiError(400, "Email is required.");
  }
  if (!password || String(password).length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters.");
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await Admin.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, "An admin with this email already exists.");
  }

  const sanitizedPages = Array.isArray(allowedPages)
    ? allowedPages.filter((p) => ALL_ADMIN_PAGES.includes(p))
    : ["dashboard", "orders"];

  if (sanitizedPages.length === 0) {
    throw new ApiError(400, "Select at least one allowed page for the sub-admin.");
  }

  const passwordHash = await bcrypt.hash(String(password), 10);

  const created = await Admin.create({
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash,
    role: "sub_admin",
    allowedPages: sanitizedPages,
    storeSlug,
    isActive: true,
  });

  res.status(201).json({
    admin: serializeAdmin(created),
  });
});

/**
 * DELETE /api/auth/admins/:id (Master Admin only)
 */
export const deleteSubAdmin = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const target = await Admin.findOne({ _id: req.params.id, storeSlug });

  if (!target) {
    throw new ApiError(404, "Admin account not found.");
  }

  if (isMasterRole(target.role) || String(target._id) === String(req.admin._id)) {
    throw new ApiError(400, "Master admin accounts cannot be deleted.");
  }

  await target.deleteOne();

  res.json({
    success: true,
    deletedId: target._id,
  });
});

/**
 * PUT /api/auth/change-password (Master Admin only - update display name and/or password)
 */
export const changeMasterPassword = asyncHandler(async (req, res) => {
  const { name, newPassword } = req.body || {};

  const hasNameUpdate = name !== undefined;
  const hasPasswordUpdate =
    newPassword !== undefined && String(newPassword).length > 0;

  if (!hasNameUpdate && !hasPasswordUpdate) {
    throw new ApiError(
      400,
      "Provide an updated admin name or a new password."
    );
  }

  const admin = await Admin.findById(req.admin._id);
  if (!admin) {
    throw new ApiError(404, "Admin account not found.");
  }

  if (hasNameUpdate) {
    const trimmedName = String(name).trim();
    if (!trimmedName) {
      throw new ApiError(400, "Admin name cannot be empty.");
    }
    admin.name = trimmedName;
  }

  if (hasPasswordUpdate) {
    if (String(newPassword).length < 6) {
      throw new ApiError(400, "New password must be at least 6 characters.");
    }
    admin.passwordHash = await bcrypt.hash(String(newPassword), 10);
  }

  await admin.save();

  res.json({
    success: true,
    message: hasPasswordUpdate
      ? "Master admin profile and password updated successfully."
      : "Master admin name updated successfully.",
    admin: serializeAdmin(admin),
  });
});
