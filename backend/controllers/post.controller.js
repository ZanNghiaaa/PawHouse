const { Post, User } = require("../models");

const postController = {
  // Get all posts (admin only)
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

  // Get published posts (public)
  async getPublicPosts(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        search,
      } = req.query;

      const query = { status: "published" };

      if (search) {
        query.$text = { $search: search };
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);// tinh toán số bản ghi cần bỏ qua

      const [posts, total] = await Promise.all([
        Post.find(query)
          .populate("authorId", "email profile")
          .populate("tagIds", "name slug")
          .sort({ publishedAt: -1, createdAt: -1 })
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
      console.error("Error getting public posts:", error);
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
        // Only admin can publish directly, users create drafts
        status: req.user.roles?.includes("admin") && status === "published" ? "published" : "draft",
        authorId: req.user._id,
        tagIds: tagIds || [],
      };
// Set publishedAt if status is published
      if (postData.status === "published") {
        postData.publishedAt = new Date();
      }
// Create post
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

  // Get current user's posts
  async getMyPosts(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const query = { authorId: req.user._id };

      if (status) {
        query.status = status;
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
      console.error("Error getting user posts:", error);
      res.status(500).json({ message: "Lỗi khi tải bài viết" });
    }
  },

  // Update user's own post
  async updateMyPost(req, res) {
    try {
      const { title, excerpt, content, coverImageUrl } = req.body;

      const post = await Post.findById(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Không tìm thấy bài viết" });
      }

      // Check if user owns this post
      if (post.authorId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Bạn không có quyền chỉnh sửa bài viết này" });
      }

      // Update fields
      if (title !== undefined) post.title = title;
      if (excerpt !== undefined) post.excerpt = excerpt;
      if (content !== undefined) post.content = content;
      if (coverImageUrl !== undefined) post.coverImageUrl = coverImageUrl;

      // Auto-generate slug from title if title changed
      if (title !== undefined) {
        const baseSlug = title
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/đ/g, "d")
          .replace(/[^a-z0-9\s-]/g, "")
          .trim()
          .replace(/\s+/g, "-");

        // Check if slug exists (excluding current post)
        let slug = baseSlug;
        let counter = 1;
        while (true) {
          const existingPost = await Post.findOne({ 
            slug, 
            _id: { $ne: post._id } 
          });
          if (!existingPost) break;
          slug = `${baseSlug}-${counter}`;
          counter++;
        }
        post.slug = slug;
      }

      // When user updates, set back to draft for re-approval
      post.status = "draft";

      await post.save();
      const updatedPost = await Post.findById(post._id)
        .populate("authorId", "email profile")
        .populate("tagIds", "name slug");

      res.json({ post: updatedPost });
    } catch (error) {
      console.error("Error updating user post:", error);
      res.status(500).json({ message: "Lỗi khi cập nhật bài viết" });
    }
  },

  // Delete user's own post
  async deleteMyPost(req, res) {
    try {
      const post = await Post.findById(req.params.id);

      if (!post) {
        return res.status(404).json({ message: "Không tìm thấy bài viết" });
      }

      // Check if user owns this post
      if (post.authorId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Bạn không có quyền xóa bài viết này" });
      }

      await Post.findByIdAndDelete(req.params.id);
      res.json({ message: "Xóa bài viết thành công" });
    } catch (error) {
      console.error("Error deleting user post:", error);
      res.status(500).json({ message: "Lỗi khi xóa bài viết" });
    }
  },
};

module.exports = postController;
