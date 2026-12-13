import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  ShoppingCart,
  IndianRupee,
  Package,
  TrendingUp,
  Download,
  Receipt,
} from "lucide-react";
import Header from "../../components/layout/Header";
import PageHeader from "../../components/ui/PageHeader";
import MetricCard from "../../components/ui/MetricCard";
import SearchInput from "../../components/ui/SearchInput";
import FilterDropdown from "../../components/ui/FilterDropdown";
import DateRangePicker from "../../components/ui/DateRangePicker";
import Drawer from "../../components/ui/Drawer";
import { Money, Num, Units, DateText } from "../../components/ui/Display";
import { PrimaryButton, SecondaryButton } from "../../components/ui/Button";
import { MetricGridSkeleton } from "../../components/ui/LoadingSkeleton";
import ChartCard from "../../components/charts/ChartCard";
import {
  RevenueTrendChart,
  HorizontalBarComparison,
} from "../../components/charts/AnalyticsCharts";
import SaleTable from "../../components/sale/SaleTable";
import { getAllSales } from "../../services/saleService";
import { useToast } from "../../context/ToastContext";
import {
  formatCsvDecimal,
  formatInputDate,
  formatRelativeTime,
} from "../../lib/format";

const PAGE_SIZE = 10;

const SalesList = () => {
  const [sales, setSales] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [productFilter, setProductFilter] = useState("ALL");
  const [datePreset, setDatePreset] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [trendMetric, setTrendMetric] = useState("revenue");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedSale, setSelectedSale] = useState(null);
  const { success } = useToast();

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const data = await getAllSales();
      setSales(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load sales", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePresetChange = (preset) => {
    setDatePreset(preset);
    if (preset === "ALL") {
      setStartDate("");
      setEndDate("");
      return;
    }
    const end = new Date();
    const start = new Date();
    if (preset === "30D") start.setDate(end.getDate() - 30);
    else if (preset === "90D") start.setDate(end.getDate() - 90);
    else if (preset === "6M") start.setMonth(end.getMonth() - 6);
    setStartDate(formatInputDate(start));
    setEndDate(formatInputDate(end));
  };

  const productOptions = useMemo(() => {
    const names = new Set();
    sales.forEach((s) =>
      s.items?.forEach((it) => {
        if (it.productName) names.add(it.productName);
      })
    );
    return [
      { value: "ALL", label: "All Products" },
      ...Array.from(names)
        .sort()
        .map((n) => ({ value: n, label: n })),
    ];
  }, [sales]);

  const filteredSales = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return sales.filter((s) => {
      const matchesSearch =
        !q ||
        s.saleCode?.toLowerCase().includes(q) ||
        s.createdByUsername?.toLowerCase().includes(q) ||
        s.notes?.toLowerCase().includes(q) ||
        s.items?.some((it) => it.productName?.toLowerCase().includes(q));

      const matchesProduct =
        productFilter === "ALL" ||
        s.items?.some((it) => it.productName === productFilter);

      const d = s.saleDate || "";
      const matchesStart = !startDate || d >= startDate;
      const matchesEnd = !endDate || d <= endDate;

      return matchesSearch && matchesProduct && matchesStart && matchesEnd;
    });
  }, [sales, searchTerm, productFilter, startDate, endDate]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, productFilter, startDate, endDate]);

  const metrics = useMemo(() => {
    const totalTransactions = filteredSales.length;
    const grossRevenue = filteredSales.reduce(
      (sum, s) => sum + Number(s.totalAmount || 0),
      0
    );
    const unitsSold = filteredSales.reduce(
      (sum, s) =>
        sum +
        (s.items?.reduce((iSum, it) => iSum + Number(it.quantity || 0), 0) || 0),
      0
    );
    const avgOrderValue =
      totalTransactions > 0 ? grossRevenue / totalTransactions : 0;

    return { totalTransactions, grossRevenue, unitsSold, avgOrderValue };
  }, [filteredSales]);

  const salesTrendData = useMemo(() => {
    const byDate = {};
    filteredSales.forEach((s) => {
      const key = s.saleDate || "Unknown";
      if (!byDate[key]) byDate[key] = { date: key, revenue: 0, units: 0 };
      byDate[key].revenue += Number(s.totalAmount || 0);
      byDate[key].units +=
        s.items?.reduce((acc, it) => acc + Number(it.quantity || 0), 0) || 0;
    });
    return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredSales]);

  const topProductsData = useMemo(() => {
    const map = {};
    filteredSales.forEach((s) => {
      s.items?.forEach((it) => {
        const name = it.productName || "Product";
        map[name] =
          (map[name] || 0) +
          Number(it.subtotal || Number(it.unitPrice || 0) * Number(it.quantity || 0));
      });
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [filteredSales]);

  const handleExportCSV = () => {
    const headers = [
      "Order Code",
      "Sale Date",
      "Items",
      "Units",
      "Total Amount (INR)",
      "Operator",
      "Notes",
    ];
    const rows = filteredSales.map((s) => {
      const itemsStr =
        s.items?.map((it) => `${it.productName} (x${it.quantity})`).join("; ") || "";
      const units =
        s.items?.reduce((acc, it) => acc + Number(it.quantity || 0), 0) || 0;
      return [
        s.saleCode,
        s.saleDate,
        `"${itemsStr.replace(/"/g, '""')}"`,
        units,
        formatCsvDecimal(s.totalAmount),
        s.createdByUsername || "System",
        `"${(s.notes || "").replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `demandopt-sales-${formatInputDate(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    success("Sales records exported to CSV.");
  };

  const totalPages = Math.max(1, Math.ceil(filteredSales.length / PAGE_SIZE));
  const paginatedSales = filteredSales.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Sales Analytics"
        breadcrumbs={[
          { label: "DemandOpt AI", to: "/dashboard" },
          { label: "Analytics" },
          { label: "Sales Analytics" },
        ]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6">
        <PageHeader
          title="Sales Analytics"
          subtitle="Historical order velocity and SKU revenue distribution."
          accent="sales"
          icon={ShoppingCart}
          badge={`${filteredSales.length} orders`}
          actions={
            <>
              <SecondaryButton
                size="sm"
                icon={Download}
                onClick={handleExportCSV}
                disabled={filteredSales.length === 0}
              >
                Export CSV
              </SecondaryButton>
              <Link to="/sales/add">
                <PrimaryButton size="sm" icon={Plus}>
                  Record Sale
                </PrimaryButton>
              </Link>
            </>
          }
        />

        {/* KPI Cards */}
        {loading ? (
          <MetricGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard
              title="Total Transactions"
              numericValue={metrics.totalTransactions}
              valueType="int"
              subtitle="Filtered order count"
              icon={Receipt}
              accent="sky"
            />
            <MetricCard
              title="Units Sold"
              numericValue={metrics.unitsSold}
              valueType="int"
              subtitle="Cumulative demand volume"
              icon={Package}
              accent="violet"
            />
            <MetricCard
              priority="primary"
              title="Gross Revenue"
              numericValue={metrics.grossRevenue}
              valueType="money"
              subtitle="Transaction order total"
              icon={IndianRupee}
              accent="cyan"
              sparklineData={salesTrendData.map((d) => d.revenue)}
            />
            <MetricCard
              title="Average Order Value"
              numericValue={metrics.avgOrderValue}
              valueType="money"
              subtitle="Revenue per transaction"
              icon={TrendingUp}
              accent="cyan"
            />
          </div>
        )}

        {/* Analytics Visualizations */}
        {!loading && sales.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ChartCard
                title="Sales Demand & Revenue Timeline"
                subtitle="Chronological sales activity feeding demand models"
                height="h-68"
                isEmpty={salesTrendData.length === 0}
                actions={
                  <div className="inline-flex items-center p-0.5 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[10px]">
                    {[
                      { id: "revenue", label: "Revenue" },
                      { id: "units", label: "Units" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTrendMetric(opt.id)}
                        className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                          trendMetric === opt.id
                            ? "bg-[var(--bg-overlay)] text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                }
              >
                <RevenueTrendChart
                  data={salesTrendData}
                  mode="area"
                  dataKey={trendMetric}
                  xKey="date"
                  accentHex={trendMetric === "revenue" ? "var(--accent-ink)" : "var(--secondary)"}
                  secondaryHex="var(--secondary)"
                  seriesLabel={trendMetric === "revenue" ? "Revenue" : "Units Sold"}
                  isCurrency={trendMetric === "revenue"}
                />
              </ChartCard>
            </div>

            <ChartCard
              title="Top Products by Revenue"
              subtitle="Highest grossing SKUs in range"
              height="h-68"
              isEmpty={topProductsData.length === 0}
            >
              <HorizontalBarComparison
                data={topProductsData}
                barColor="var(--accent-ink)"
                seriesLabel="Product Revenue"
              />
            </ChartCard>
          </div>
        )}

        {/* Filter Controls */}
        <div className="rounded-[14px] surface-raised p-4 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search by order code, product, operator..."
              className="sm:max-w-xs"
            />
            <FilterDropdown
              label="Filter by product"
              icon={Package}
              value={productFilter}
              onChange={setProductFilter}
              options={productOptions}
            />
          </div>

          <DateRangePicker
            preset={datePreset}
            onPresetChange={handlePresetChange}
            startDate={startDate}
            endDate={endDate}
            onStartChange={(val) => {
              setDatePreset("CUSTOM");
              setStartDate(val);
            }}
            onEndChange={(val) => {
              setDatePreset("CUSTOM");
              setEndDate(val);
            }}
          />
        </div>

        {/* Transaction Table */}
        <SaleTable
          sales={paginatedSales}
          loading={loading}
          onInspect={(sale) => setSelectedSale(sale)}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredSales.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          emptyAction={
            (searchTerm || productFilter !== "ALL" || startDate || endDate) && (
              <SecondaryButton
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setProductFilter("ALL");
                  handlePresetChange("ALL");
                }}
              >
                Reset Filters
              </SecondaryButton>
            )
          }
        />
      </div>

      {/* Transaction Detail Drawer */}
      <Drawer
        isOpen={!!selectedSale}
        onClose={() => setSelectedSale(null)}
        title={selectedSale?.saleCode || "Transaction Details"}
        subtitle={`${
          selectedSale?.saleDate ? formatRelativeTime(selectedSale.saleDate) : ""
        } · ${selectedSale?.createdByUsername || "System"}`}
      >
        {selectedSale && (
          <div className="space-y-5">
            <div className="p-4 rounded-[12px] surface-raised flex items-center justify-between">
              <div>
                <span className="micro-label block">Order Grand Total</span>
                <Money
                  value={selectedSale.totalAmount}
                  className="num-kpi text-[var(--accent-ink)] mt-1 block"
                />
              </div>
              <div className="text-right">
                <span className="micro-label block">Total Units</span>
                <Num
                  value={
                    selectedSale.items?.reduce(
                      (acc, it) => acc + Number(it.quantity || 0),
                      0
                    ) || 0
                  }
                  className="num-kpi text-[var(--text-primary)] mt-1 block"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-[12px] surface-raised flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Transaction Date</span>
              <DateText
                value={selectedSale.saleDate}
                mode="date"
                className="font-medium text-[var(--text-primary)]"
              />
            </div>

            {selectedSale.notes && (
              <div className="p-3.5 rounded-[12px] surface-raised">
                <span className="micro-label block mb-1">Reference Notes</span>
                <p className="text-xs text-[var(--text-secondary)]">{selectedSale.notes}</p>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="micro-label">
                Line Items (<Num value={selectedSale.items?.length || 0} />)
              </h4>
              <div className="rounded-[12px] surface-raised divide-y divide-[var(--border-subtle)]">
                {selectedSale.items?.map((it, idx) => (
                  <div
                    key={it.id || idx}
                    className="p-3.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[var(--text-primary)] truncate">
                        {it.productName}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5 flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono">{it.productSku}</span>
                        <span>·</span>
                        <span className="num">
                          <Num value={it.quantity} /> × <Money value={it.unitPrice} />
                        </span>
                      </p>
                    </div>
                    <Money
                      value={it.subtotal || Number(it.unitPrice) * Number(it.quantity)}
                      className="num-table font-semibold text-[var(--text-primary)] shrink-0"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default SalesList;
