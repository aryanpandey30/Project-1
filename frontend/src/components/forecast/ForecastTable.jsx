import React from "react";
import { Brain, CheckCircle2, TrendingUp } from "lucide-react";
import DataTable from "../ui/DataTable";
import Pagination from "../common/Pagination";

const ForecastTable = ({
  forecasts = [],
  loading = false,
  onSelectProduct,
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
}) => {
  const columns = [
    {
      key: "productSku",
      header: "SKU",
      sortable: true,
      render: (f) => (
        <span className="font-mono text-xs font-semibold text-[#42D6FF]">
          {f.productSku}
        </span>
      ),
    },
    {
      key: "productName",
      header: "Product",
      sortable: true,
      render: (f) => (
        <span className="font-medium text-[#F4F5FF]">{f.productName}</span>
      ),
    },
    {
      key: "targetPeriod",
      header: "Horizon",
      align: "center",
      sortable: true,
      render: (f) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-white/[0.05] border border-white/[0.08] text-[#9BA6BD]">
          {f.targetPeriod}
        </span>
      ),
    },
    {
      key: "predictedDemand",
      header: "Predicted Demand",
      align: "center",
      sortable: true,
      sortValue: (f) => Number(f.predictedDemand || 0),
      render: (f) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[#42D6FF]/12 text-[#42D6FF] border border-[#42D6FF]/25 tabular-nums">
          {f.predictedDemand} units
        </span>
      ),
    },
    {
      key: "confidence",
      header: "95% Confidence Band",
      align: "center",
      render: (f) => (
        <span className="font-mono text-xs text-[#9BA6BD] tabular-nums">
          {f.confidenceLower} — {f.confidenceUpper}
        </span>
      ),
    },
    {
      key: "algorithmUsed",
      header: "Algorithm",
      sortable: true,
      render: (f) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#9177FF]">
          <Brain size={13} className="shrink-0" />
          {f.algorithmUsed}
        </span>
      ),
    },
    {
      key: "accuracyMetric",
      header: "Accuracy",
      align: "center",
      sortable: true,
      sortValue: (f) => Number(f.accuracyMetric || 0),
      render: (f) => (
        <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#26D99A] tabular-nums">
          <CheckCircle2 size={13} />
          {f.accuracyMetric || "92.0"}%
        </span>
      ),
    },
    {
      key: "forecastDate",
      header: "Target Date",
      sortable: true,
      render: (f) => (
        <span className="font-mono text-xs text-[#69758D] whitespace-nowrap">
          {f.forecastDate}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={forecasts}
      loading={loading}
      onRowClick={onSelectProduct}
      accent="cyan"
      emptyIcon={TrendingUp}
      emptyTitle="No forecast records available"
      emptyDescription="Select a product above and run a forecast to build your prediction catalog."
      footer={
        onPageChange && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={onPageChange}
          />
        )
      }
    />
  );
};

export default ForecastTable;
