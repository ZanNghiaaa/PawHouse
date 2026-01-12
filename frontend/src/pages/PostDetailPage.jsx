import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Header, Footer } from "../components/layout";
import { postApi } from "../services/api";

export default function PostDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);

  useEffect(() => {
    loadPost();
    loadRelatedPosts();
  }, [slug]);

  const loadPost = async () => {
    try {
      setLoading(true);
      const data = await postApi.getBySlug(slug);
      
      // Check if post is published
      if (data.post.status !== "published") {
        setError("Bài viết không tồn tại hoặc chưa được xuất bản");
        return;
      }
      
      setPost(data.post);
    } catch (err) {
      setError(err.message || "Không thể tải bài viết");
      console.error("Error loading post:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadRelatedPosts = async () => {
    try {
      const data = await postApi.getPublic();
      const publishedPosts = (data.posts || data || [])
        .filter((p) => p.status === "published" && p.slug !== slug)
        .slice(0, 3);
      setRelatedPosts(publishedPosts);
    } catch (err) {
      console.error("Error loading related posts:", err);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="font-['Inter',sans-serif] bg-gray-50 min-h-screen">
        <Header />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Đang tải bài viết...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="font-['Inter',sans-serif] bg-gray-50 min-h-screen">
        <Header />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="text-6xl mb-4">😞</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Không tìm thấy bài viết
            </h3>
            <p className="text-gray-500 mb-6">{error}</p>
            <Link
              to="/cong-dong"
              className="inline-block px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-full font-medium hover:from-orange-600 hover:to-amber-600 transition-all"
            >
              ← Quay lại cộng đồng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="font-['Inter',sans-serif] bg-gray-50 min-h-screen">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b mt-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-orange-500">
              Trang chủ
            </Link>
            <span>›</span>
            <Link to="/cong-dong" className="hover:text-orange-500">
              Cộng đồng
            </Link>
            <span>›</span>
            <span className="text-gray-900 font-medium truncate">
              {post.title}
            </span>
          </div>
        </div>
      </div>

      {/* Article */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-gray-600">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 flex items-center justify-center text-white font-semibold">
                {post.authorId?.profile?.fullName?.charAt(0)?.toUpperCase() ||
                  "A"}
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {post.authorId?.profile?.fullName || "Admin"}
                </p>
                <p className="text-sm text-gray-500">
                  {formatDate(post.publishedAt || post.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cover Image */}
        {post.coverImageUrl && (
          <div className="mb-8 rounded-2xl overflow-hidden shadow-lg">
            <img
              src={post.coverImageUrl}
              alt={post.title}
              className="w-full h-auto"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
        )}

        {/* Excerpt */}
        {post.excerpt && (
          <div className="mb-8 p-6 bg-orange-50 border-l-4 border-orange-500 rounded-lg">
            <p className="text-lg text-gray-700 italic">{post.excerpt}</p>
          </div>
        )}

        {/* Content */}
        <div className="prose prose-lg max-w-none mb-12">
          <div
            className="text-gray-800 leading-relaxed whitespace-pre-wrap"
            style={{ lineHeight: "1.8" }}
          >
            {post.content}
          </div>
        </div>

        {/* Tags */}
        {post.tagIds && post.tagIds.length > 0 && (
          <div className="mb-12">
            <div className="flex flex-wrap gap-2">
              {post.tagIds.map((tag) => (
                <span
                  key={tag._id}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-orange-100 hover:text-orange-700 transition-colors cursor-pointer"
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Share & Actions */}
        <div className="border-t border-b border-gray-200 py-6 mb-12">
          <div className="flex items-center justify-between">
            <Link
              to="/cong-dong"
              className="flex items-center gap-2 text-gray-600 hover:text-orange-500 transition-colors"
            >
              <span>←</span>
              <span>Quay lại cộng đồng</span>
            </Link>
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                <span>👍</span>
                <span>Thích</span>
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                <span>💬</span>
                <span>Bình luận</span>
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                <span>🔗</span>
                <span>Chia sẻ</span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Bài viết liên quan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost) => (
                <Link
                  key={relatedPost._id}
                  to={`/cong-dong/${relatedPost.slug}`}
                  className="group"
                >
                  <article className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all overflow-hidden">
                    {relatedPost.coverImageUrl ? (
                      <div className="h-40 overflow-hidden">
                        <img
                          src={relatedPost.coverImageUrl}
                          alt={relatedPost.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src =
                              "https://via.placeholder.com/300x200?text=PawHouse";
                          }}
                        />
                      </div>
                    ) : (
                      <div className="h-40 bg-gradient-to-br from-orange-400 to-amber-400 flex items-center justify-center">
                        <span className="text-4xl">🐾</span>
                      </div>
                    )}
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-orange-500 transition-colors">
                        {relatedPost.title}
                      </h3>
                      <p className="text-sm text-gray-500 mt-2">
                        {formatDate(
                          relatedPost.publishedAt || relatedPost.createdAt
                        )}
                      </p>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      <Footer />
    </div>
  );
}
