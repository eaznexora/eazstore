import { Router } from "express";
import {
  getAnalyticsCharts,
  getAnalyticsOverview,
} from "../controllers/analyticsController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/overview", protect, getAnalyticsOverview);
router.get("/charts", protect, getAnalyticsCharts);

export default router;
