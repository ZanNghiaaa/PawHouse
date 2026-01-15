import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import {
  HomePage,
  AuthPage,
  ProfilePage,
  EditProfilePage,
  ProductsPage,
  ProductDetailPage,
  CommunityPage,
  PostDetailPage,
  CreatePostPage,
  MyPostsPage,
  AdminDashboardPage,
  AdminProductsPage,
  AdminProductDetailPage,
  AdminCategoriesPage,
  AdminPostsPage,
} from "./pages";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/san-pham" element={<ProductsPage />} />
        <Route path="/san-pham/:slug" element={<ProductDetailPage />} />
        <Route path="/cong-dong" element={<CommunityPage />} />
        <Route path="/cong-dong/tao-bai-viet" element={<CreatePostPage />} />
        <Route path="/cong-dong/bai-viet-cua-toi" element={<MyPostsPage />} />
        <Route path="/cong-dong/:slug" element={<PostDetailPage />} />
        <Route path="/tai-khoan" element={<ProfilePage />} />
        <Route path="/tai-khoan/chinh-sua" element={<EditProfilePage />} />
        <Route path="/quan-tri" element={<AdminDashboardPage />} />
        <Route path="/quan-tri/san-pham" element={<AdminProductsPage />} />
        <Route
          path="/quan-tri/san-pham/:id"
          element={<AdminProductDetailPage />}
        />
        <Route path="/quan-tri/danh-muc" element={<AdminCategoriesPage />} />
        <Route path="/quan-tri/cong-dong" element={<AdminPostsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
