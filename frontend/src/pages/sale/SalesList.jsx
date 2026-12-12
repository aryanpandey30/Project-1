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
import { formatCurrency, formatNumber } from "../../design/tokens";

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
    setStartDate(start.toISOString().split("T")[0]);
    setEndDate(end.toISOString().split("T")[0]);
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
        Number(s.totalAmount || 0).toFixed(2),
        s.createdByUsername || "System",
        `"${(s.notes || "").replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `demandopt-sales-${new Date().toISOString().split("T")[0]}.csv`;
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
          subtitle="Explore historical transactions and understand product-level demand patterns."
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
              value={formatNumber(metrics.totalTransactions)}
              numericValue={metrics.totalTransactions}
              formatter={(v) => formatNumber(Math.round(v))}
              subtitle="Filtered order count"
              icon={Receipt}
              accent="sky"
            />
            <MetricCard
              title="Units Sold"
              value={formatNumber(metrics.unitsSold)}
              numericValue={metrics.unitsSold}
              formatter={(v) => formatNumber(Math.round(v))}
              subtitle="Cumulative demand volume"
              icon={Package}
              accent="cyan"
            />
            <MetricCard
              priority="primary"
              title="Gross Revenue"
              value={formatCurrency(metrics.grossRevenue)}
              numericValue={metrics.grossRevenue}
              formatter={(v) => formatCurrency(v)}
              subtitle="Transaction order total"
              icon={IndianRupee}
              accent="sky"
              sparklineData={salesTrendData.map((d) => d.revenue)}
            />
            <MetricCard
              title="Average Order Value"
              value={formatCurrency(metrics.avgOrderValue)}
              numericValue={metrics.avgOrderValue}
              formatter={(v) => formatCurrency(v)}
              subtitle="Revenue per transaction"
              icon={TrendingUp}
              accent="violet"
            />
          </div>
        )}

        {/* Analytics Visualizations */}
        {!loading && sales.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ChartCard
                title="Sales Demand & Revenue Timeline"
                subtitle="Chronological sales activity powering demand model training"
                height="h-68"
                isEmpty={salesTrendData.length === 0}
                actions={
                  <div className="inline-flex items-center p-0.5 bg-[#0D1222] border border-white/[0.08] rounded-[9px]">
                    <button
                      type="button"
                      onClick={() => setTrendMetric("revenue")}
                      className={`px-2.5 py-1 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
                        trendMetric === "revenue"
                          ? "bg-[#192238] text-[#F4F5FF]"
                          : "text-[#9BA6BD] hover:text-[#F4F5FF]"
                      }`}
                    >
                      Revenue
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrendMetric("units")}
                      className={`px-2.5 py-1 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
                        trendMetric === "units"
                          ? "bg-[#192238] text-[#F4F5FF]"
                          : "text-[#9BA6BD] hover:text-[#F4F5FF]"
                      }`}
                    >
                      Units
                    </button>
                  </div>
                }
              >
                <RevenueTrendChart
                  data={salesTrendData}
                  mode="area"
                  dataKey={trendMetric}
                  xKey="date"
                  accentHex="#38BDF8"
                  secondaryHex="#7957FF"
                  seriesLabel={trendMetric === "revenue" ? "Revenue" : "Units Sold"}
                  isCurrency={trendMetric === "revenue"}
                />
              </ChartCard>
            </div>

            <ChartCard
              title="Top Products by Revenue"
              subtitle="Highest grossing SKUs in selected range"
              height="h-68"
              isEmpty={topProductsData.length === 0}
            >
              <HorizontalBarComparison
                data={topProductsData}
                barColor="#38BDF8"
                seriesLabel="Product Revenue"
              />
            </ChartCard>
          </div>
        )}

        {/* Filter Controls */}
        <div className="rounded-[14px] border border-white/[0.075] bg-[#131A2B] p-4 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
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
        subtitle={`${selectedSale?.saleDate || ""} · Operator: ${
          selectedSale?.createdByUsername || "System"
        }`}
      >
        {selectedSale && (
          <div className="space-y-5">
            <div className="p-4 rounded-[12px] bg-[#131A2B] border border-white/[0.07] flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#69758D] block">
                  Order Grand Total
                </span>
                <span className="text-2xl font-mono font-semibold text-sky-400 tabular-nums">
                  {formatCurrency(selectedSale.totalAmount)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] uppercase tracking-wider text-[#69758D] block">
                  Total Units
                </span>
                <span className="text-xl font-mono font-semibold text-[#F4F5FF] tabular-nums">
                  {selectedSale.items?.reduce(
                    (acc, it) => acc + Number(it.quantity || 0),
                    0
                  ) || 0}
                </span>
              </div>
            </div>

            {selectedSale.notes && (
              <div className="p-3.5 rounded-[12px] bg-[#131A2B] border border-white/[0.07]">
                <span className="text-[11px] font-mono uppercase text-[#69758D] block mb-1">
                  Reference Notes
                </span>
                <p className="text-xs text-[#9BA6BD]">{selectedSale.notes}</p>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#9BA6BD]">
                Line Items ({selectedSale.items?.length || 0})
              </h4>
              <div className="rounded-[12px] bg-[#131A2B] border border-white/[0.07] divide-y divide-white/[0.06]">
                {selectedSale.items?.map((it, idx) => (
                  <div
                    key={it.id || idx}
                    className="p-3.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#F4F5FF] truncate">
                        {it.productName}
                      </p>
                      <p className="font-mono text-[11px] text-[#69758D] mt-0.5">
                        {it.productSku} · {it.quantity} × {formatCurrency(it.unitPrice)}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-[#F4F5FF] tabular-nums shrink-0">
                      {formatCurrency(
                        it.subtotal || Number(it.unitPrice) * Number(it.quantity)
                      )}
                    </span>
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
