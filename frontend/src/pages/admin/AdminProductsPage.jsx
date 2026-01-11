import { useState, useEffect } from "react";
import { AdminLayout } from "../../components/admin";
import ProductTable from "../../components/admin/ProductTable";
import ProductForm from "../../components/admin/ProductForm";
import { productApi } from "../../services/api";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsData, categoriesData] = await Promise.all([
        productApi.getAll(),
        productApi.getCategories(),
      ]);

      console.log("=== API Response ===");
      console.log("Raw productsData:", productsData);
      console.log(
        "First product:",
        productsData.products?.[0] || productsData?.[0]
      );
      console.log(
        "First product images:",
        productsData.products?.[0]?.images || productsData?.[0]?.images
      );

      setProducts(productsData.products || productsData || []);
      setCategories(categoriesData.categories || categoriesData || []);
    } catch (err) {
      setError(err.message);
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleDelete = async (productId) => {
    if (!confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;

    try {
      await productApi.delete(productId);
      setProducts(products.filter((p) => p._id !== productId));
    } catch (err) {
      alert("Lỗi khi xóa sản phẩm: " + err.message);
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingProduct) {
        console.log("Updating product:", editingProduct._id, formData);
        const updated = await productApi.update(editingProduct._id, formData);
        setProducts(
          products.map((p) =>
            p._id === editingProduct._id ? updated.product || updated : p
          )
        );
      } else {
        console.log("Creating product:", formData);
        const created = await productApi.create(formData);
        setProducts([created.product || created, ...products]);
      }
      setShowForm(false);
      setEditingProduct(null);
    } catch (err) {
      console.error("Form submit error:", err);
      throw err;
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleToggleStatus = async (productId, currentStatus) => {
    try {
      // Find the product to get all its data
      const product = products.find((p) => p._id === productId);
      if (!product) {
        alert("Không tìm thấy sản phẩm");
        return;
      }

      // Send complete product data with only isActive changed
      await productApi.update(productId, {
        name: product.name,
        slug: product.slug,
        description: product.description,
        brand: product.brand,
        categoryIds: product.categoryIds?.map((cat) =>
          typeof cat === "string" ? cat : cat._id
        ),
        images: product.images || [],
        isActive: !currentStatus,
      });

      setProducts(
        products.map((p) =>
          p._id === productId ? { ...p, isActive: !currentStatus } : p
        )
      );
    } catch (err) {
      alert("Lỗi khi cập nhật trạng thái: " + err.message);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchSearch =
      !searchTerm ||
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchCategory =
      !filterCategory ||
      product.categoryIds?.some((id) =>
        typeof id === "string"
          ? id === filterCategory
          : id._id === filterCategory
      );

    const matchStatus =
      filterStatus === "" ||
      (filterStatus === "active" && product.isActive) ||
      (filterStatus === "inactive" && !product.isActive);

    return matchSearch && matchCategory && matchStatus;
  });

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Đang tải...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Quản lý sản phẩm
            </h1>
            <p className="text-gray-600 mt-1">
              Quản lý danh sách sản phẩm của cửa hàng
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg hover:shadow-lg transition-all"
          >
            <span className="text-xl">+</span>
            <span className="font-medium">Thêm sản phẩm</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tìm kiếm
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tên sản phẩm, thương hiệu..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Danh mục
              </label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trạng thái
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Tất cả</option>
                <option value="active">Đang hoạt động</option>
                <option value="inactive">Tạm ngưng</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Table */}
        <ProductTable
          products={filteredProducts}
          categories={categories}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
        />

        {/* Product Form Modal */}
        {showForm && (
          <ProductForm
            product={editingProduct}
            categories={categories}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        )}
      </div>
    </AdminLayout>
  );
}
