//Lê Nhựt Hào
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const config = require("./config");
const models = require("./models");

const authRoutes = require("./routes/auth");
const productRouter = require("./routes/product.routes");
const categoryRoutes = require("./routes/category");
const postRoutes = require("./routes/post");
const wishlistRouter = require("./routes/wishlist.routes");
const cartRouter = require("./routes/cart.routes");
const reviewRouter = require("./routes/review.routes");
const orderRouter = require("./routes/order.routes");
const stockRouter = require("./routes/stock.routes");
const warehouseRouter = require("./routes/warehouse.routes");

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
      try {
        await models[modelName].syncIndexes();
      } catch (indexError) {
        // Handle index conflicts gracefully
        if (indexError.code === 86 || indexError.codeName === 'IndexKeySpecsConflict') {
          console.warn(`Index conflict for ${modelName}, attempting to drop and recreate...`);
          try {
            // Drop existing conflicting indexes and recreate
            await models[modelName].collection.dropIndexes();
            await models[modelName].syncIndexes();
            console.log(`Fixed index conflict for ${modelName}`);
          } catch (dropError) {
            console.error(`Failed to fix index conflict for ${modelName}:`, dropError.message);
          }
        } else {
          console.error(`Index sync error for ${modelName}:`, indexError.message);
        }
      }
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
app.use("/api/posts", postRoutes);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/cart", cartRouter);
app.use("/api/reviews", reviewRouter);
app.use("/api/orders", orderRouter);
app.use("/api/stock", stockRouter);
app.use("/api/warehouses", warehouseRouter);

// Error handling
app.use((err, req, res, _next) => {
  console.error("[ERROR]", err);
  res.status(500).json({ error: err.message || "Internal Server Error" });
});

app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
