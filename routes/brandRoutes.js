const express = require("express");
const router = express.Router();
const brandController = require("../controllers/brandController");
const authMiddleware = require("../middleware/authMiddleware");

// Protected routes
router.post("/", authMiddleware, brandController.createBrand);
router.put("/:id", authMiddleware, brandController.updateBrand);
router.delete("/:id", authMiddleware, brandController.deleteBrand);

// Public routes
router.get("/", brandController.getAllBrands);
router.get("/:id", brandController.getBrandById);

module.exports = router;
