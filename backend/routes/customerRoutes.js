import { Router } from "express";
import {
  deleteCustomer,
  getCustomerProfile,
  getCustomers,
  saveCustomerProfile,
} from "../controllers/customerController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, getCustomers);
router.get("/profile", getCustomerProfile);
router.put("/profile", saveCustomerProfile);
router.delete("/:id", protect, deleteCustomer);

export default router;
