const { Category } = require("../models");

const categoryController = {
  // Get all categories
  async getAll(req, res) {
    try {
      const { isActive } = req.query; //Lấy tham số isActive từ URL query, Gọi đến /api/category?isActive=true

      const query = {}; //Tạo object rỗng để xây dựng điều kiện tìm trong MongoDB.
      if (isActive !== undefined) {
        //!== dùng để so sánh, không tự đổi kiểu dữ liệu như !=
        query.isActive = isActive === "true"; //"==="so sánh tuyệt đối (so cả giá trị lẫn kiểu)
      }

      const categories = await Category.find(query)
        .populate("parentId", "name slug")
        .sort({ name: 1 });

      res.json({ categories });
    } catch (error) {
      console.error("Error getting categories:", error);
      res.status(500).json({ error: "Lỗi khi lấy danh sách danh mục" });
    }
  },

  // Get category by ID
  async getById(req, res) {
    try {
      const category = await Category.findById(req.params.id).populate(
        "parentId",
        "name slug"
      );

      if (!category) {
        return res.status(404).json({ error: "Không tìm thấy danh mục" });
      }

      res.json({ category });
    } catch (error) {
      console.error("Error getting category:", error);
      res.status(500).json({ error: "Lỗi khi lấy thông tin danh mục" });
    }
  },

  // Create new category
  async create(req, res) {
    try {
      const { parentId, name, slug, description, isActive } = req.body;

      // Check if user is admin
      if (!req.user.roles?.includes("admin")) {
        //? tránh lỗi khi roles không xác thực
        return res.status(403).json({ error: "Không có quyền thực hiện" });
      }

      // Check if slug already exists
      const existingCategory = await Category.findOne({ slug }); //Slug là một chuỗi ngắn, không dấu, không khoảng trắng, dùng trong URL để định danh nội dung.
      if (existingCategory) {
        return res.status(400).json({ error: "Slug đã tồn tại" });
      }

      const category = new Category({
        parentId,
        name,
        slug,
        description,
        isActive,
      });

      await category.save();
      await category.populate("parentId", "name slug"); //Lấy thông tin danh mục cha để trả về frontend ngay

      res.status(201).json({ category });
    } catch (error) {
      console.error("Error creating category:", error);
      res.status(500).json({ error: "Lỗi khi tạo danh mục" });
    }
  },

  // Update category
  async update(req, res) {
    try {
      const { parentId, name, slug, description, isActive } = req.body;

      // Check if user is admin
      if (!req.user.roles?.includes("admin")) {
        return res.status(403).json({ error: "Không có quyền thực hiện" });
      }

      // Check if slug is being changed and if it already exists
      if (slug) {
        const existingCategory = await Category.findOne({
          slug,
          _id: { $ne: req.params.id }, //$ne not equal = khác
        }); //dùng để loại trừ chính bản ghi đang cập nhật ra khỏi kiểm tra trùng slug, tránh việc hệ thống hiểu nhầm là trùng với chính nó
        if (existingCategory) {
          return res.status(400).json({ error: "Slug đã tồn tại" });
        }
      }

      const category = await Category.findByIdAndUpdate(
        req.params.id, //Id của category cần update
        { parentId, name, slug, description, isActive },
        { new: true, runValidators: true } //new: true trả về dl sau khi update
      ).populate("parentId", "name slug");

      if (!category) {
        return res.status(404).json({ error: "Không tìm thấy danh mục" });
      }

      res.json({ category });
    } catch (error) {
      console.error("Error updating category:", error);
      res.status(500).json({ error: "Lỗi khi cập nhật danh mục" });
    }
  },

  // Delete category
  async delete(req, res) {
    try {
      // Check if user is admin
      if (!req.user.roles?.includes("admin")) {
        return res.status(403).json({ error: "Không có quyền thực hiện" });
      }

      const category = await Category.findByIdAndDelete(req.params.id);

      if (!category) {
        return res.status(404).json({ error: "Không tìm thấy danh mục" });
      }

      res.json({ message: "Xóa danh mục thành công" });
    } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ error: "Lỗi khi xóa danh mục" });
    }
  },
};

module.exports = categoryController;
