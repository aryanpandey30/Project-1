import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import Header from "../../components/layout/Header";
import PageHeader from "../../components/ui/PageHeader";
import SaleForm from "../../components/sale/SaleForm";
import { recordSale } from "../../services/saleService";
import { useToast } from "../../context/ToastContext";

const AddSale = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { success } = useToast();

  const handleRecord = async (payload) => {
    try {
      setLoading(true);
      setError("");
      await recordSale(payload);
      success("Sales order recorded & inventory updated!");
      navigate("/sales");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to record sale order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Record Sales Order"
        breadcrumbs={[
          { label: "DemandOpt AI", to: "/dashboard" },
          { label: "Sales Analytics", to: "/sales" },
          { label: "Record Sale" },
        ]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-5">
        <Link
          to="/sales"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft size={14} strokeWidth={1.5} /> Back to Sales Analytics
        </Link>

        <PageHeader
          title="Record New Sales Order"
          subtitle="Automatically deduct stock levels and feed demand telemetry into forecasting models."
          accent="sales"
          icon={ShoppingCart}
        />

        {error && (
          <div className="p-4 rounded-[10px] bg-rose-400/10 border border-rose-400/30 text-[var(--status-critical)] text-sm">
            {error}
          </div>
        )}

        <SaleForm onSubmit={handleRecord} loading={loading} />
      </div>
    </div>
  );
};

export default AddSale;
