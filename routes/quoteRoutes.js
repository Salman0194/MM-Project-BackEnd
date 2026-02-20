const express = require("express");
const router = express.Router();
const quoteController = require("../controllers/quoteController");
const authMiddleware = require("../middleware/authMiddleware");

// Public
router.post("/", quoteController.createQuote);

// Admin Protected
router.get("/", authMiddleware, quoteController.getAllQuotes);
router.get("/:id", authMiddleware, quoteController.getQuoteById);
router.put("/:id/status", authMiddleware, quoteController.updateQuoteStatus);
router.delete("/:id", authMiddleware, quoteController.deleteQuote);

module.exports = router;
