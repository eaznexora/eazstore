import { Router } from "express";
import {
  changeMasterPassword,
  createSubAdmin,
  deleteSubAdmin,
  getMe,
  listAdmins,
  loginAdmin,
  logoutAdmin,
} from "../controllers/authController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.post("/login", loginAdmin);
router.post("/logout", logoutAdmin);
router.get("/me", protect, getMe);

// Master Admin team & security endpoints
router.get("/admins", protect, authorize("master"), listAdmins);
router.post("/admins", protect, authorize("master"), createSubAdmin);
router.delete("/admins/:id", protect, authorize("master"), deleteSubAdmin);
router.put(
  "/change-password",
  protect,
  authorize("master"),
  changeMasterPassword
);

export default router;
