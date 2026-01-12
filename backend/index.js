const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const config = require("./config");
const models = require("./models");

const authRoutes = require("./routes/auth.routes");
const productRouter = require("./routes/product.routes");
const categoryRoutes = require("./routes/category.routes");
const wishlistRouter = require("./routes/wishlist.routes");
const cartRouter = require("./routes/cart.routes");
const reviewRouter = require("./routes/review.routes");
const orderRouter = require("./routes/order.routes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(config.mongoUri)
  .then(async () => {
    console.log("MongoDB connected successfully");

    const modelNames = Object.keys(models);
    for (const modelName of modelNames) {
      await models[modelName].syncIndexes();
    }
    console.log(`Synced indexes for ${modelNames.length} models`);
  })
  .catch((err) => console.error("MongoDB connection error:", err));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "PawHouse API is running" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRouter);
app.use("/api/categories", categoryRoutes);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/cart", cartRouter);
app.use("/api/reviews", reviewRouter);
app.use("/api/orders", orderRouter);

// Error handling
app.use((err, req, res, _next) => {
  console.error("[ERROR]", err);
  res.status(500).json({ error: err.message || "Internal Server Error" });
});

app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
