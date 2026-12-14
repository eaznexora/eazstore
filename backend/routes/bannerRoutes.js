import { Router } from "express";
import {
  createBanner,
  deleteBanner,
  getBanners,
  updateBanner,
} from "../controllers/bannerController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/", getBanners);
router.post("/", protect, createBanner);
router.put("/:id", protect, updateBanner);
router.delete("/:id", protect, deleteBanner);

export default router;
