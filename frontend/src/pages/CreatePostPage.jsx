import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header, Footer } from "../components/layout";
import UserPostForm from "../components/user/UserPostForm";
import { STORAGE_KEYS } from "../utils/constants";

export default function CreatePostPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem(STORAGE_KEYS.USER);
    if (!userData) {
      // Redirect to login if not logged in
      alert("Vui lòng đăng nhập để tạo bài viết");
      navigate("/login");
      return;
    }
    setUser(JSON.parse(userData));
  }, [navigate]);

  const handleSuccess = () => {
    alert("Bài viết của bạn đã được gửi thành công! Bài viết sẽ được quản trị viên xem xét và phê duyệt.");
    navigate("/cong-dong");
  };

  const handleCancel = () => {
    navigate("/cong-dong");
  };

  if (!user) {
    return null; // or loading spinner
  }

  return (
    <div className="font-['Inter',sans-serif] bg-gray-50 min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              ✍️ Tạo bài viết mới
            </h1>
            <p className="text-gray-600">
              Chia sẻ kinh nghiệm, câu chuyện và kiến thức về thú cưng của bạn
              với cộng đồng
            </p>
          </div>

          <UserPostForm onSuccess={handleSuccess} onCancel={handleCancel} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
