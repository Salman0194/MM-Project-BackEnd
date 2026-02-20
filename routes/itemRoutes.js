const express = require("express");
const router = express.Router();

const itemController = require("../controllers/itemController");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload"); // multer middleware

// =========================
// Protected Routes
// =========================

// Create Item (with image upload)
router.post(
  "/",
  authMiddleware,
  upload.single("image"), // field name must match frontend
  itemController.createItem
);

// Update Item (with optional image upload)
router.put(
  "/:id",
  authMiddleware,
  upload.single("image"),
  itemController.updateItem
);

// Delete Item
router.delete(
  "/:id",
  authMiddleware,
  itemController.deleteItem
);

// =========================
// Public Routes
// =========================

// Get All Items
router.get("/", itemController.getAllItems);

// Get Single Item
router.get("/:id", itemController.getItemById);

module.exports = router;
