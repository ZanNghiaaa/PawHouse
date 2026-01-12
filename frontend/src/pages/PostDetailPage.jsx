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
    <div className="font-['Inter',sans-serif] bg-gradient-to-b from-gray-50 via-white to-gray-50 min-h-screen">
      <Header />

      {/* Breadcrumb Bar - Fixed Above Article */}
      <div className="bg-white border-b border-gray-200 mt-16 sticky top-16 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-orange-500 transition-colors flex items-center gap-1">
              <span>🏠</span>
              <span>Trang chủ</span>
            </Link>
            <span className="text-gray-400">›</span>
            <Link to="/cong-dong" className="hover:text-orange-500 transition-colors">
              Cộng đồng
            </Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-900 font-medium truncate max-w-xs md:max-w-md">
              {post.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Main Article Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <article className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Article Header with Cover Image */}
          {post.coverImageUrl && (
            <div className="relative h-[450px] lg:h-[550px] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent z-10"></div>
              <img
                src={post.coverImageUrl}
                alt={post.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
              <div className="absolute bottom-0 left-0 right-0 z-20 p-6 sm:p-8 lg:p-12">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white drop-shadow-2xl leading-tight mb-6">
                  {post.title}
                </h1>
                
                {/* Author Info in Image Overlay */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3 bg-black/30 backdrop-blur-md rounded-full px-5 py-3 border border-white/20">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold text-lg shadow-xl border-2 border-white/50">
                      {post.authorId?.profile?.fullName?.charAt(0)?.toUpperCase() || "A"}
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">
                        {post.authorId?.profile?.fullName || "Admin"}
                      </p>
                      <p className="text-xs text-white/90 flex items-center gap-1.5">
                        <span>📅</span>
                        <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Article Content */}
          <div className="p-8 lg:p-12">
            {/* Title if no cover image */}
            {!post.coverImageUrl && (
              <>
                <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
                  {post.title}
                </h1>
                
                {/* Author Info for posts without cover */}
                <div className="flex items-center gap-3 mb-8 pb-8 border-b border-gray-100">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {post.authorId?.profile?.fullName?.charAt(0)?.toUpperCase() || "A"}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-base">
                      {post.authorId?.profile?.fullName || "Admin"}
                    </p>
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <span>📅</span>
                      <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* Excerpt with modern styling */}
            {post.excerpt && (
              <div className="relative mb-10">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-500 to-amber-500 rounded-full"></div>
                <div className="pl-6 pr-6 py-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl border border-orange-100">
                  <div className="flex items-start gap-3">
                    <span className="text-3xl mt-1">💡</span>
                    <p className="text-lg text-gray-700 leading-relaxed font-medium">
                      {post.excerpt}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Content with better typography */}
            <div className="prose prose-lg max-w-none mb-12">
              <div
                className="text-gray-800 leading-[1.9] whitespace-pre-wrap text-[17px]"
                style={{
                  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
                }}
              >
                {post.content}
              </div>
            </div>

            {/* Tags with modern design */}
            {post.tagIds && post.tagIds.length > 0 && (
              <div className="mb-10 pb-10 border-b border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xl">🏷️</span>
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                    Từ khóa
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {post.tagIds.map((tag) => (
                    <span
                      key={tag._id}
                      className="group px-5 py-2.5 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-orange-50 hover:to-amber-50 border border-gray-200 hover:border-orange-300 text-gray-700 hover:text-orange-700 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md"
                    >
                      #{tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Bar with modern buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 mb-10 border-y border-gray-100">
              <Link
                to="/cong-dong"
                className="group flex items-center gap-2 px-6 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-full font-semibold transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <span className="group-hover:-translate-x-1 transition-transform">←</span>
                <span>Quay lại cộng đồng</span>
              </Link>
              <div className="flex items-center gap-3">
                <button className="group flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-blue-700 rounded-full font-semibold transition-all duration-200 shadow-sm hover:shadow-md">
                  <span className="group-hover:scale-125 transition-transform">👍</span>
                  <span>Thích</span>
                </button>
                <button className="group flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 text-green-700 rounded-full font-semibold transition-all duration-200 shadow-sm hover:shadow-md">
                  <span className="group-hover:scale-125 transition-transform">💬</span>
                  <span>Bình luận</span>
                </button>
                <button className="group flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 text-purple-700 rounded-full font-semibold transition-all duration-200 shadow-sm hover:shadow-md">
                  <span className="group-hover:scale-125 transition-transform">🔗</span>
                  <span>Chia sẻ</span>
                </button>
              </div>
            </div>

            {/* Related Posts with modern card design */}
            {relatedPosts.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-2xl">📚</span>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Bài viết liên quan
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedPosts.map((relatedPost) => (
                    <Link
                      key={relatedPost._id}
                      to={`/cong-dong/${relatedPost.slug}`}
                      className="group block"
                    >
                      <article className="bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 hover:border-orange-300 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
                        {relatedPost.coverImageUrl ? (
                          <div className="h-44 overflow-hidden bg-gray-100">
                            <img
                              src={relatedPost.coverImageUrl}
                              alt={relatedPost.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.parentElement.innerHTML = '<div class="h-44 w-full bg-gradient-to-br from-orange-200 to-amber-200 flex items-center justify-center"><span class="text-6xl">🐾</span></div>';
                              }}
                            />
                          </div>
                        ) : (
                          <div className="h-44 bg-gradient-to-br from-orange-400 via-amber-400 to-orange-500 flex items-center justify-center">
                            <span className="text-5xl group-hover:scale-125 transition-transform duration-300">🐾</span>
                          </div>
                        )}
                        <div className="p-5">
                          <h3 className="font-bold text-gray-900 line-clamp-2 group-hover:text-orange-500 transition-colors mb-3 text-lg leading-tight">
                            {relatedPost.title}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span>📅</span>
                            <span>
                              {formatDate(
                                relatedPost.publishedAt || relatedPost.createdAt
                              )}
                            </span>
                          </div>
                        </div>
                      </article>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      </div>

      {/* Bottom spacing */}
      <div className="h-16"></div>

      <Footer />
    </div>
  );
}
