const { Product } = require("../models");

const productController = {
  // Get all products
  async getAll(req, res) {
    try {
      const {
        page = 1,
        limit = 50,
        search,
        categoryId,
        isActive,
        brand,
      } = req.query; //nhằm lấy tham số lọc và phân trang từ URL

      const query = {};

      if (search) {
        query.$text = { $search: search }; //$text là toán tử tìm kiếm toàn văn của MongoDB.
      } //$search là tham số của $text, tìm theo từ khóa search người dùng nhập.

      if (categoryId) {
        query.categoryIds = categoryId; //categoryIds thường là mảng ObjectId. Lọc theo danh mục
      }

      if (isActive !== undefined) {
        query.isActive = isActive === "true";
      }

      if (brand) {
        query.brand = { $regex: brand, $options: "i" }; //$regex = tìm gần đúng, $options: "i" = không phân biệt hoa thường
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);
      //parseInt(page) dùng để chuyển một chuỗi (string) thành số nguyên (number).

      const [products, total] = await Promise.all([
        Product.find(query)
          .populate("categoryIds", "name slug")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit)),
        Product.countDocuments(query),
      ]);

      res.json({
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      });
    } catch (error) {
      console.error("Error getting products:", error);
      res.status(500).json({ error: "Lỗi khi lấy danh sách sản phẩm" });
    }
  },

  // Get product by ID
  async getById(req, res) {
    try {
      const product = await Product.findById(req.params.id)
        .populate("categoryIds", "name slug")
        .populate("createdBy", "firstName lastName email");

      if (!product) {
        return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
      }

      res.json({ product });
    } catch (error) {
      console.error("Error getting product:", error);
      res.status(500).json({ error: "Lỗi khi lấy thông tin sản phẩm" });
    }
  },

  // Get product by slug (for public pages)
  async getBySlug(req, res) {
    try {
      const product = await Product.findOne({ slug: req.params.slug })
        .populate("categoryIds", "name slug")
        .populate("createdBy", "firstName lastName email");

      if (!product) {
        return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
      }

      // Only return active products for public access
      if (!product.isActive) {
        return res.status(404).json({ error: "Sản phẩm không khả dụng" });
      }

      res.json({ product });
    } catch (error) {
      console.error("Error getting product by slug:", error);
      res.status(500).json({ error: "Lỗi khi lấy thông tin sản phẩm" });
    }
  },

  // Create new product
  async create(req, res) {
    try {
      const { name, slug, description, brand, categoryIds, images, isActive } =
        req.body;

      // Check if user is admin
      if (!req.user.roles?.includes("admin")) {
        return res.status(403).json({ error: "Không có quyền thực hiện" });
      }

      // Check if slug already exists
      const existingProduct = await Product.findOne({ slug });
      if (existingProduct) {
        return res.status(400).json({ error: "Slug đã tồn tại" });
      }

      const product = new Product({
        name,
        slug,
        description,
        brand,
        categoryIds,
        images,
        isActive,
        createdBy: req.user._id,
      });

      await product.save();
      await product.populate("categoryIds", "name slug");

      res.status(201).json({ product });
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ error: "Lỗi khi tạo sản phẩm" });
    }
  },

  // Update product
  async update(req, res) {
    try {
      console.log("\n========== UPDATE PRODUCT REQUEST ==========");
      console.log("URL:", req.originalUrl);
      console.log("Method:", req.method);
      console.log("Params ID:", req.params.id);
      console.log("Body:", JSON.stringify(req.body, null, 2));
      console.log("User:", req.user?.email);
      console.log("User roles:", req.user?.roles);

      const { name, slug, description, brand, categoryIds, images, isActive } =
        req.body;

      // Check if user is admin
      if (!req.user.roles?.includes("admin")) {
        console.log("❌ User is not admin");
        return res.status(403).json({ error: "Không có quyền thực hiện" });
      }

      // Get current product first - using direct MongoDB query to support string _id
      console.log("🔍 Finding product with ID:", req.params.id);
      const db = req.app.locals.db || Product.db.db;
      const productsCollection = db.collection("products");

      // Try to find by string _id first (for legacy data)
      let currentProduct = await productsCollection.findOne({
        _id: req.params.id,
      });

      if (!currentProduct) {
        // Try ObjectId if string didn't work
        try {
          const mongoose = require("mongoose");
          currentProduct = await productsCollection.findOne({
            _id: new mongoose.Types.ObjectId(req.params.id),
          });
        } catch (e) {
          // Invalid ObjectId format
        }
      }

      if (!currentProduct) {
        console.log("❌ Product not found in database");
        return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
      }

      console.log("✅ Product found:", currentProduct.name);

      // Check if slug is being changed and if it already exists
      if (slug && slug !== currentProduct.slug) {
        console.log("🔍 Checking slug uniqueness:", slug);
        const existingProduct = await productsCollection.findOne({
          slug,
          _id: { $ne: currentProduct._id },
        });
        if (existingProduct) {
          console.log("❌ Slug already exists");
          return res.status(400).json({ error: "Slug đã tồn tại" });
        }
      }

      console.log("🔄 Updating product...");

      // Only update fields that have valid values
      const updateData = { updatedAt: new Date() };
      if (name !== undefined && name !== null) updateData.name = name;
      if (slug !== undefined && slug !== null) updateData.slug = slug;
      if (description !== undefined) updateData.description = description;
      if (brand !== undefined) updateData.brand = brand;
      if (categoryIds !== undefined) updateData.categoryIds = categoryIds;
      if (images !== undefined) updateData.images = images;
      if (isActive !== undefined) updateData.isActive = isActive;

      console.log("Update data:", updateData);

      const updateResult = await productsCollection.findOneAndUpdate(
        { _id: currentProduct._id },
        { $set: updateData },
        { returnDocument: "after" }
      );

      const product = updateResult.value || updateResult;

      console.log("✅ Product updated successfully");
      console.log("==========================================\n");
      res.json({ product });
    } catch (error) {
      console.error("❌ Error updating product:", error);
      res
        .status(500)
        .json({ error: "Lỗi khi cập nhật sản phẩm: " + error.message });
    }
  },

  // Delete product
  async delete(req, res) {
    try {
      console.log("\n========== DELETE PRODUCT REQUEST ==========");
      console.log("Product ID:", req.params.id);
      console.log("User:", req.user?.email);

      // Check if user is admin
      if (!req.user.roles?.includes("admin")) {
        console.log("❌ User is not admin");
        return res.status(403).json({ error: "Không có quyền thực hiện" });
      }

      // Get database connection
      const db = req.app.locals.db || Product.db.db;
      const productsCollection = db.collection("products");

      // Try to find by string _id first
      let product = await productsCollection.findOne({
        _id: req.params.id,
      });

      if (!product) {
        // Try ObjectId if string didn't work
        try {
          const mongoose = require("mongoose");
          product = await productsCollection.findOne({
            _id: new mongoose.Types.ObjectId(req.params.id),
          });
        } catch (e) {
          // Invalid ObjectId format
        }
      }

      if (!product) {
        console.log("❌ Product not found");
        return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
      }

      console.log("✅ Product found:", product.name);

      // Delete the product
      await productsCollection.deleteOne({ _id: product._id });

      console.log("✅ Product deleted successfully");
      console.log("==========================================\n");

      res.json({ message: "Xóa sản phẩm thành công" });
    } catch (error) {
      console.error("❌ Error deleting product:", error);
      res.status(500).json({ error: "Lỗi khi xóa sản phẩm" });
    }
  },
};

module.exports = productController;
