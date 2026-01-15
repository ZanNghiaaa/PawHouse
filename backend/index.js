const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const config = require("./config");
const models = require("./models");
const { authRoutes, productRoutes, categoryRoutes, postRoutes } = require("./routes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(config.mongoUri)
  .then(async () => {
    console.log("MongoDB connected successfully");

    // Sync indexes for all models
    const modelNames = Object.keys(models);
    for (const modelName of modelNames) {
      await models[modelName].syncIndexes();
    }
    console.log(`Synced indexes for ${modelNames.length} models`);
  })
  .catch((err) => console.error("MongoDB connection error:", err));

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "PawHouse API is running" });
});

// Get all collections info
app.get("/api/collections", async (req, res) => {
  try {
    const collections = await mongoose.connection.db
      .listCollections()
      .toArray();
    res.json({
      count: collections.length,
      collections: collections.map((c) => c.name),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/posts", postRoutes);

// Error handling middleware
app.use((err, req, res, _next) => {
  console.error("[ERROR]", err);
  res.status(500).json({ error: err.message || "Internal Server Error" });
});

app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
