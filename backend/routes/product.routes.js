//Lê Nhựt Hào
const express = require("express");
const { body, param, query, validationResult } = require("express-validator");
const productController = require("../controllers/product.controller.js");
const { protectRoute } = require("../middlewares/auth");
// const { uploadSingle, handleUploadError } = require("../middlewares/upload.middleware");

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }
  next();
};

// Validation rules - Simplified
const createProductValidation = [
  body("name").trim().notEmpty().withMessage("Product name is required"),
  body("slug").trim().notEmpty().withMessage("Product slug is required"),
  body("categoryIds")
    .isArray({ min: 1 })
    .withMessage("At least one category is required"),
  body("categoryIds.*").isMongoId().withMessage("Invalid category ID"),
];

const updateProductValidation = [
  param("id").isMongoId().withMessage("Invalid product ID"),
];

const getProductByIdValidation = [
  param("id").isMongoId().withMessage("Invalid product ID"),
];

const deleteProductValidation = [
  param("id").isMongoId().withMessage("Invalid product ID"),
  query("hardDelete")
    .optional()
    .isBoolean()
    .withMessage("hardDelete must be a boolean value"),
];

const getAllProductsValidation = [
  query("categoryId").optional().isMongoId().withMessage("Invalid category ID"),
];

const searchProductsValidation = [
  query("q").trim().notEmpty().withMessage("Search query is required"),
];

// Routes

// POST /products - Create a new product
router.post(
  "/",
  ...protectRoute(["admin"]),
  // uploadSingle("image"),
  // handleUploadError,
  createProductValidation,
  handleValidationErrors,
  productController.create,
);

// GET /products - Get all products with pagination, search, and filtering
router.get(
  "/",
  getAllProductsValidation,
  handleValidationErrors,
  productController.getAll,
);

// GET /products/stats - Get product statistics
router.get("/stats", productController.getStats);

// GET /products/slug/:slug - Get product by slug (MUST be before /:id route)
router.get("/slug/:slug", productController.getBySlug);

// GET /products/search - Search products
router.get(
  "/search",
  searchProductsValidation,
  handleValidationErrors,
  productController.search,
);

// GET /products/:id - Get product by ID
router.get(
  "/:id",
  getProductByIdValidation,
  handleValidationErrors,
  productController.getById,
);

// PUT /products/:id - Update product
router.put(
  "/:id",
  ...protectRoute(["admin"]),
  // uploadSingle("image"),
  // handleUploadError,
  updateProductValidation,
  handleValidationErrors,
  productController.update,
);

// DELETE /products/:id - Delete product (soft delete by default, hard delete with ?hardDelete=true)
router.delete(
  "/:id",
  ...protectRoute(["admin"]),
  deleteProductValidation,
  handleValidationErrors,
  productController.delete,
);

module.exports = router;
