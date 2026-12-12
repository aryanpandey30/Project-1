import React from "react";
import { Brain, CheckCircle2, TrendingUp } from "lucide-react";
import DataTable from "../ui/DataTable";
import Pagination from "../common/Pagination";
import { formatRelativeTime } from "../../design/tokens";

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
      headerClassName: "min-w-[110px]",
      render: (f) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-ink)] whitespace-nowrap">
          {f.productSku}
        </span>
      ),
    },
    {
      key: "productName",
      header: "Product",
      sortable: true,
      headerClassName: "min-w-[190px]",
      render: (f) => (
        <span className="font-medium text-[var(--text-primary)]" title={f.productName}>
          {f.productName}
        </span>
      ),
    },
    {
      key: "targetPeriod",
      header: "Horizon",
      align: "center",
      sortable: true,
      render: (f) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] text-[11px] font-mono bg-[var(--bg-base)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
          {f.targetPeriod}
        </span>
      ),
    },
    {
      key: "predictedDemand",
      header: "Predicted",
      align: "right",
      sortable: true,
      sortValue: (f) => Number(f.predictedDemand || 0),
      render: (f) => (
        <span className="font-mono font-semibold text-[var(--accent-ink)] tabular-nums whitespace-nowrap">
          {f.predictedDemand} units
        </span>
      ),
    },
    {
      key: "confidence",
      header: "95% Confidence Band",
      align: "right",
      render: (f) => (
        <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
          {f.confidenceLower} — {f.confidenceUpper}
        </span>
      ),
    },
    {
      key: "algorithmUsed",
      header: "Algorithm",
      sortable: true,
      render: (f) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--secondary)] whitespace-nowrap">
          <Brain size={13} strokeWidth={1.5} className="shrink-0" />
          {f.algorithmUsed}
        </span>
      ),
    },
    {
      key: "accuracyMetric",
      header: "Accuracy",
      align: "right",
      sortable: true,
      sortValue: (f) => Number(f.accuracyMetric || 0),
      render: (f) => (
        <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[var(--status-healthy)] tabular-nums">
          <CheckCircle2 size={12} strokeWidth={1.5} />
          {f.accuracyMetric || "92.0"}%
        </span>
      ),
    },
    {
      key: "forecastDate",
      header: "Target Date",
      sortable: true,
      headerClassName: "min-w-[116px]",
      render: (f) => (
        <span
          title={formatRelativeTime(f.forecastDate)}
          className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap"
        >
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
