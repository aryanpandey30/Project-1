import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, PackagePlus } from "lucide-react";
import Header from "../../components/layout/Header";
import PageHeader from "../../components/ui/PageHeader";
import ProductForm from "../../components/product/ProductForm";
import { createProduct } from "../../services/productService";
import { useToast } from "../../context/ToastContext";

const AddProduct = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { success } = useToast();

  const handleCreate = async (payload) => {
    try {
      setLoading(true);
      setError("");
      await createProduct(payload);
      success("Product added to catalog successfully!");
      navigate("/products");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Add New Product"
        breadcrumbs={[
          { label: "DemandOpt AI", to: "/dashboard" },
          { label: "Product Catalog", to: "/products" },
          { label: "Add Product" },
        ]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-5">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA6BD] hover:text-[#F4F5FF] transition-colors"
        >
          <ArrowLeft size={14} /> Back to Product Catalog
        </Link>

        <PageHeader
          title="Add New Product"
          subtitle="Configure SKU, supplier lead time, holding rates, and pricing parameters."
          accent="products"
          icon={PackagePlus}
        />

        {error && (
          <div className="p-4 rounded-[12px] bg-[#FF647C]/12 border border-[#FF647C]/30 text-[#FF647C] text-sm">
            {error}
          </div>
        )}

        <ProductForm onSubmit={handleCreate} loading={loading} />
      </div>
    </div>
  );
};

export default AddProduct;
