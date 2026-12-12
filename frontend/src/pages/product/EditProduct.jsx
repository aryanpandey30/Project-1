import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Package } from "lucide-react";
import Header from "../../components/layout/Header";
import PageHeader from "../../components/ui/PageHeader";
import ProductForm from "../../components/product/ProductForm";
import { ChartSkeleton } from "../../components/ui/LoadingSkeleton";
import { getProductById, updateProduct } from "../../services/productService";
import { useToast } from "../../context/ToastContext";

const EditProduct = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { success } = useToast();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setFetching(true);
      const data = await getProductById(id);
      setProduct(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load product details");
    } finally {
      setFetching(false);
    }
  };

  const handleUpdate = async (payload) => {
    try {
      setLoading(true);
      setError("");
      await updateProduct(id, payload);
      success("Product updated successfully!");
      navigate("/products");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 pb-12">
      <Header
        title={`Edit Product${product?.sku ? ` · ${product.sku}` : ""}`}
        breadcrumbs={[
          { label: "DemandOpt AI", to: "/dashboard" },
          { label: "Product Catalog", to: "/products" },
          { label: product?.sku || "Edit" },
        ]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-5">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft size={14} strokeWidth={1.5} /> Back to Product Catalog
        </Link>

        <PageHeader
          title={product ? `Edit ${product.name}` : "Edit Product"}
          subtitle="Modify product attributes, pricing, and optimization parameters."
          accent="products"
          icon={Package}
          badge={product?.sku}
        />

        {error && (
          <div className="p-4 rounded-[10px] bg-rose-400/10 border border-rose-400/30 text-[var(--status-critical)] text-sm">
            {error}
          </div>
        )}

        {fetching ? (
          <ChartSkeleton height="h-80" />
        ) : (
          <ProductForm
            initialData={product}
            onSubmit={handleUpdate}
            isEdit
            loading={loading}
          />
        )}
      </div>
    </div>
  );
};

export default EditProduct;
