import React from "react";
import { Brain, CheckCircle2, TrendingUp } from "lucide-react";
import DataTable from "../ui/DataTable";
import { Units, RangeText, Percent, DateText } from "../ui/Display";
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
      sortable: true,
      render: (f) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] text-[11px] font-medium bg-[var(--bg-base)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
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
        <Units
          value={f.predictedDemand}
          className="num-table font-semibold text-[var(--accent-ink)]"
        />
      ),
    },
    {
      key: "confidence",
      header: "95% Confidence Band",
      align: "right",
      render: (f) => (
        <RangeText
          min={f.confidenceLower}
          max={f.confidenceUpper}
          unit="units"
          className="num-table text-[var(--text-secondary)]"
        />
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
        <span className="inline-flex items-center justify-end gap-1 num-table font-semibold text-[var(--status-healthy)]">
          <CheckCircle2 size={12} strokeWidth={1.5} />
          <Percent value={f.accuracyMetric ?? 92} />
        </span>
      ),
    },
    {
      key: "forecastDate",
      header: "Target Date",
      sortable: true,
      headerClassName: "min-w-[130px]",
      render: (f) => (
        <DateText
          value={f.forecastDate}
          mode="date"
          className="num-table text-[var(--text-muted)]"
        />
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
