import { Router } from "express";
import {
  getStoreSettings,
  updateStoreSettings,
  updateStoreStatus,
} from "../controllers/storeController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/", getStoreSettings);
router.patch("/status", protect, updateStoreStatus);
router.put(
  "/settings",
  protect,
  authorize("super_admin", "manager"),
  updateStoreSettings
);

export default router;
