const { Post, User } = require("../models");

const postController = {
  // Get all posts
  async getAll(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        status,
        authorId,
      } = req.query;

      const query = {};

      if (search) {
        query.$text = { $search: search };
      }

      if (status) {
        query.status = status;
      }

      if (authorId) {
        query.authorId = authorId;
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [posts, total] = await Promise.all([
        Post.find(query)
          .populate("authorId", "email profile")
          .populate("tagIds", "name slug")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit)),
        Post.countDocuments(query),
      ]);

      res.json({
        posts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      });
    } catch (error) {
      console.error("Error getting posts:", error);
      res.status(500).json({ message: "Lỗi khi lấy danh sách bài viết" });
    }
  },

  // Get single post
  async getById(req, res) {
    try {
      const post = await Post.findById(req.params.id)
        .populate("authorId", "email profile")
        .populate("tagIds", "name slug");

      if (!post) {
        return res.status(404).json({ message: "Không tìm thấy bài viết" });
      }

      res.json({ post });
    } catch (error) {
      console.error("Error getting post:", error);
      res.status(500).json({ message: "Lỗi khi lấy bài viết" });
    }
  },

  // Get post by slug
  async getBySlug(req, res) {
    try {
      const post = await Post.findOne({ slug: req.params.slug })
        .populate("authorId", "email profile")
        .populate("tagIds", "name slug");

      if (!post) {
        return res.status(404).json({ message: "Không tìm thấy bài viết" });
      }

      res.json({ post });
    } catch (error) {
      console.error("Error getting post by slug:", error);
      res.status(500).json({ message: "Lỗi khi lấy bài viết" });
    }
  },

  // Create post
  async create(req, res) {
    try {
      const { title, slug, excerpt, content, coverImageUrl, status, tagIds } = req.body;

      // Validate required fields
      if (!title || !content) {
        return res
          .status(400)
          .json({ message: "Tiêu đề và nội dung là bắt buộc" });
      }

      // Check if slug already exists
      if (slug) {
        const existingPost = await Post.findOne({ slug });
        if (existingPost) {
          return res.status(400).json({ message: "Slug đã tồn tại" });
        }
      }

      const postData = {
        title,
        slug: slug || title
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/đ/g, "d")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
        excerpt,
        content,
        coverImageUrl,
        status: status || "draft",
        authorId: req.user._id,
        tagIds: tagIds || [],
      };

      if (status === "published") {
        postData.publishedAt = new Date();
      }

      const post = await Post.create(postData);
      const populatedPost = await Post.findById(post._id)
        .populate("authorId", "email profile")
        .populate("tagIds", "name slug");

      res.status(201).json({ post: populatedPost });
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Lỗi khi tạo bài viết" });
    }
  },

  // Update post
  async update(req, res) {
    try {
      const { title, slug, excerpt, content, coverImageUrl, status, tagIds } = req.body;

      const post = await Post.findById(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Không tìm thấy bài viết" });
      }

      // Check if slug is being changed and if it already exists
      if (slug && slug !== post.slug) {
        const existingPost = await Post.findOne({ slug });
        if (existingPost) {
          return res.status(400).json({ message: "Slug đã tồn tại" });
        }
      }

      // Update fields
      if (title !== undefined) post.title = title;
      if (slug !== undefined) post.slug = slug;
      if (excerpt !== undefined) post.excerpt = excerpt;
      if (content !== undefined) post.content = content;
      if (coverImageUrl !== undefined) post.coverImageUrl = coverImageUrl;
      if (tagIds !== undefined) post.tagIds = tagIds;
      
      if (status !== undefined) {
        post.status = status;
        if (status === "published" && !post.publishedAt) {
          post.publishedAt = new Date();
        }
      }

      await post.save();
      const updatedPost = await Post.findById(post._id)
        .populate("authorId", "email profile")
        .populate("tagIds", "name slug");

      res.json({ post: updatedPost });
    } catch (error) {
      console.error("Error updating post:", error);
      res.status(500).json({ message: "Lỗi khi cập nhật bài viết" });
    }
  },

  // Delete post
  async delete(req, res) {
    try {
      const post = await Post.findByIdAndDelete(req.params.id);

      if (!post) {
        return res.status(404).json({ message: "Không tìm thấy bài viết" });
      }

      res.json({ message: "Xóa bài viết thành công" });
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Lỗi khi xóa bài viết" });
    }
  },

  // Toggle post status
  async toggleStatus(req, res) {
    try {
      const post = await Post.findById(req.params.id);

      if (!post) {
        return res.status(404).json({ message: "Không tìm thấy bài viết" });
      }

      // Toggle between published and draft
      if (post.status === "published") {
        post.status = "draft";
      } else {
        post.status = "published";
        if (!post.publishedAt) {
          post.publishedAt = new Date();
        }
      }

      await post.save();
      const updatedPost = await Post.findById(post._id)
        .populate("authorId", "email profile")
        .populate("tagIds", "name slug");

      res.json({ post: updatedPost });
    } catch (error) {
      console.error("Error toggling post status:", error);
      res.status(500).json({ message: "Lỗi khi thay đổi trạng thái" });
    }
  },
};

module.exports = postController;
