import { Router } from "express";
import { getMealSlots, updateMealSlot } from "../controllers/mealSlotController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/", getMealSlots);
router.put("/:id", protect, updateMealSlot);

export default router;
