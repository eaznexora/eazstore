import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { ApiError } from "../utils/helpers.js";

const router = Router();

router.post("/image", protect, upload.single("image"), (req, res, next) => {
  if (!req.file) {
    return next(new ApiError(400, "No image file provided under field 'image'."));
  }
  return res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
  });
});

export default router;
