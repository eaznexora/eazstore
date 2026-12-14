import { Router } from "express";
import {
  createOrder,
  deleteOrder,
  getOrderHistory,
  getOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/", createOrder);
router.get("/history", getOrderHistory);
router.get("/", protect, getOrders);
router.patch("/:id/status", protect, updateOrderStatus);
router.delete("/:id", protect, deleteOrder);

export default router;
