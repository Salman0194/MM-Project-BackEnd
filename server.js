const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const sequelize = require("./config/db");

const app = express();

// ==========================================
// 1. CRITICAL: DIRECTORY SETUP
// ==========================================
// Ensure the 'uploads' directory exists on the server to prevent 500 errors
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
  console.log("📁 Created 'uploads' directory");
}

// ==========================================
// 2. MIDDLEWARE
// ==========================================
app.use(cors({
  origin: "*", // Change to your specific frontend URL (e.g., http://localhost:5173) in production
}));

// Standard body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Serve static files correctly so the browser can load product images
// Access via: http://localhost:5000/uploads/filename.jpg
app.use("/uploads", express.static(uploadDir));

// ==========================================
// 3. ROUTES
// ==========================================
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/categories", require("./routes/categoryRoutes"));
app.use("/api/brands", require("./routes/brandRoutes"));
app.use("/api/items", require("./routes/itemRoutes"));
app.use("/api/quotes", require("./routes/quoteRoutes"));

// Basic health check route
app.get("/", (req, res) => {
  res.send("🚀 Server is running...");
});

// ==========================================
// 4. DATABASE CONNECTION & SERVER START
// ==========================================
const PORT = process.env.PORT || 5000;

sequelize.authenticate()
  .then(() => {
    console.log("✅ Database connected successfully");
    
    // Sync models with database
    // { alter: true } updates tables to match your model changes (useful in dev)
    return sequelize.sync({ alter: true }); 
  })
  .then(() => {
    console.log("✅ Tables synced");
    app.listen(PORT, () =>
      console.log(`🚀 Server running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err);
    process.exit(1); // Exit if DB connection fails
  });