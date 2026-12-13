# DemandOpt AI — Excellence in Detailing Polish Progress

## Phase Checklist

- [x] **Phase 0: Audit** — Inventory all pages, modals, and every numeric/date/typography formatting site
- [x] **Phase 1: One Numeric System** — `src/lib/format.js`, display components (`<Money>`, `<Num>`, `<Percent>`, `<Units>`, `<Delta>`, `<DateText>`), `.num` lining-tabular sans, count-up hardening, round chart ticks, unit tests
- [x] **Phase 2: Color & Chart Semantics** — Unified revenue/unit/forecast semantic tokens across Dashboard, Sales, Forecast, Inventory
- [x] **Phase 3: Light Theme Repair** — Cool neutral surfaces (`#F5F6F8` / `#FFFFFF`), deep olive/green `#3F6212` text/line accent, WCAG AA contrast across all components
- [x] **Phase 4: Table, Modal & Overflow Detailing** — Fixed `<colgroup>` on Reorder table, non-clipped dates on Sales/Forecast, single-scroll Notification Center, shared badge consistency
- [x] **Phase 5: Micro-Polish** — Blur-free card reveals, hero KPI contrast & glow alignment, Login `100dvh` centering, uniform eyebrow labels, toast offset, accessibility focus/aria pass
- [x] **Phase 6: Data Discrepancies Log** — Document all observed value mismatches in `DATA_DISCREPANCIES.md` without altering logic
- [ ] **Phase 7: Final QA** — Re-run grep audit, verify zero ad-hoc formatting, run tests & build, inspect dark/light & responsive breakpoints, finalize summary

---

## Pages & Surfaces Audited

1. **Login** (`frontend/src/pages/auth/Login.jsx`) & **Register** (`frontend/src/pages/auth/Register.jsx`)
2. **Dashboard / Command Surface** (`frontend/src/pages/dashboard/Dashboard.jsx`)
3. **Products** (`frontend/src/pages/product/ProductList.jsx`, `AddProduct.jsx`, `EditProduct.jsx`, `ProductTable.jsx`, `ProductForm.jsx`)
4. **Inventory Management** (`frontend/src/pages/inventory/InventoryList.jsx`, `InventoryTable.jsx`, `StockUpdateModal.jsx`)
5. **Sales Analytics** (`frontend/src/pages/sale/SalesList.jsx`, `AddSale.jsx`, `SaleTable.jsx`, `SaleForm.jsx`)
6. **AI Demand Forecast** (`frontend/src/pages/forecast/ForecastView.jsx`, `ForecastChart.jsx`, `ForecastTable.jsx`)
7. **Reorder Optimization** (`frontend/src/pages/reorder/ReorderRecommendations.jsx`, `ReorderTable.jsx`)
8. **Global Shell & Overlays**: `Sidebar.jsx`, `Header.jsx` (incl. `⌘K` Command Palette), `NotificationCenterModal.jsx`, `ConfirmDialog.jsx`, `ToastContext.jsx`, `Drawer.jsx`, `Modal.jsx`, `NotFound.jsx`, `ErrorBoundary.jsx`

---

## Phase 0 Formatting & Typography Inventory

| File | What It Formats | Current Format / Issue |
| --- | --- | --- |
| `frontend/src/design/tokens.js` | `formatCurrency`, `formatCompactCurrency`, `formatNumber`, `formatRelativeTime` | Uses `.toFixed(2)`, `.toFixed(0)`, `.toLocaleString("en-IN")`, `Math.round`, `.toLocaleDateString` |
| `frontend/src/components/ui/MetricCard.jsx` | Hero & standard KPI values, trend %, sparklines | Hero uses `font-display` (Instrument Serif old-style figures); raises `₹` (`relative top-[0.2em]`); `MetricTrend` uses `font-mono` and `.toFixed(1)` with `-` hyphen |
| `frontend/src/components/ui/PageHeader.jsx` | Page title, eyebrow, badge | `font-display` serif for title (ok), `font-mono` for numeric badges |
| `frontend/src/components/ui/InsightCard.jsx` | Metric summary footer | `font-mono` for quantities/prices/percentages |
| `frontend/src/components/charts/AnalyticsCharts.jsx` | `RevenueTrendChart`, `HealthDonutChart`, `HorizontalDistributionBar`, `HorizontalBarComparison` | Ad-hoc `${v} units`, `.toFixed(1)`, `Math.round` donut count-up in `font-display`, non-round auto Recharts ticks (`₹650`, `₹1.3K`) |
| `frontend/src/components/charts/ChartTooltip.jsx` | Chart hover values & delta % | `font-mono` on numeric values and `deltaPct.toFixed(1)% vs prev` (hyphen instead of `−`) |
| `frontend/src/components/forecast/ForecastChart.jsx` | Tooltip units, 95% CI range, x-axis dates | `${row.actualSales} units`, `${row.predictedDemand} units`, `confidenceLower – confidenceUpper` (spaced en dash), raw ISO dates on XAxis |
| `frontend/src/components/forecast/ForecastTable.jsx` | Predicted demand, 95% CI band, accuracy %, target date | `font-mono` on numbers, `{f.predictedDemand} units`, `{lower} — {upper}` (em dash), `{f.accuracyMetric \|\| "92.0"}%`, raw ISO `forecastDate` |
| `frontend/src/components/product/ProductTable.jsx` | Unit Price, Unit Cost, Lead Time, Current Stock | `font-mono` on prices/quantities; `Math.round` on progress bar |
| `frontend/src/components/inventory/InventoryTable.jsx` | Current Stock, Safety Stock, ROP, Optimal/Max, Stock Value | `font-mono` on quantities/prices; `Math.round` on progress bar |
| `frontend/src/components/inventory/StockUpdateModal.jsx` | Current & projected stock | `font-mono`, `${item.currentStock} units`, `${projectedStock} units` |
| `frontend/src/components/sale/SaleTable.jsx` | Sale date, units, total amount | `font-mono` on numbers, raw ISO `saleDate` |
| `frontend/src/components/sale/SaleForm.jsx` | Line subtotal, grand total, default date | `font-mono` on subtotal, `font-display` on grand total, `toISOString().split("T")[0]` (form input value — keep logic) |
| `frontend/src/components/reorder/ReorderTable.jsx` | Stock / ROP, EOQ qty, Lead time, Est. Cost | `font-mono` on quantities/costs, `+{r.recommendedQuantity} units`, clipped Est. Cost column |
| `frontend/src/components/alerts/NotificationCenterModal.jsx` | Alert counts, stock/safety/ROP, reorder qty/cost, PDF export | `font-mono` on prices/counts, inline `toLocaleDateString`, `toLocaleString`, `+{rec.recommendedQuantity} units` |
| `frontend/src/components/common/Pagination.jsx` | Page & item counts | `font-mono` on counts, `–` range |
| `frontend/src/pages/dashboard/Dashboard.jsx` | KPIs, secondary strip, donut legend, alerts, replenishment, forecasts, sync time | `healthyPct` `.toFixed(1)`, donut legend `.toFixed(0)` (`40%` vs `40.0%`), `toLocaleTimeString`, `+{rec.recommendedQuantity}` bare number without `units`, `font-mono` on figures |
| `frontend/src/pages/product/ProductList.jsx` | Summary KPIs, Product Drawer metrics | `.toFixed(1)` margin, `.toFixed(0)` holding rate, `font-mono` on prices/stock |
| `frontend/src/pages/inventory/InventoryList.jsx` | Summary KPIs, Inventory Drawer metrics & dates | `font-display` on drawer stock/value, `font-mono` on thresholds, `.toLocaleDateString` |
| `frontend/src/pages/sale/SalesList.jsx` | Summary KPIs, CSV export, Transaction Drawer | `.toFixed(2)` in CSV, `font-display` on drawer total & units, `font-mono` on line totals |
| `frontend/src/pages/forecast/ForecastView.jsx` | On-hand badge, insight descriptions, forecast KPIs | `{activeForecast.predictedDemand} units`, `{lower} – {upper}`, `{growth}%`, raw string interpolation |
| `frontend/src/pages/reorder/ReorderRecommendations.jsx` | Summary KPIs, priority cards, bulk count, Drawer | `font-display` on drawer EOQ/cost, `.toFixed(2)` in CSV, `font-mono` on stock/ROP/cost |
| `frontend/src/pages/auth/Login.jsx` | Demo showcase only | Static SVG artwork (`font-display` on headline ok) |
