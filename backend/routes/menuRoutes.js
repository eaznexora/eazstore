import { Router } from "express";
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItem,
  getMenuItems,
  toggleMenuAvailability,
  updateMenuItem,
} from "../controllers/menuController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/", getMenuItems);
router.get("/:idOrSlug", getMenuItem);
router.post("/", protect, createMenuItem);
router.put("/:id", protect, updateMenuItem);
router.patch("/:id/availability", protect, toggleMenuAvailability);
router.delete("/:id", protect, deleteMenuItem);

export default router;
