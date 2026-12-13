# Data & Metric Discrepancies Report

> Documented strictly during Phase 6 audit without altering backend calculations, selectors, or frontend state logic.

---

## 1. "Inventory Valuation" on Dashboard vs "Catalog Cost Value" on Products

- **Page / Component**:
  - Dashboard (`frontend/src/pages/dashboard/Dashboard.jsx:181-189`)
  - Products (`frontend/src/pages/product/ProductList.jsx:88-91`, `frontend/src/pages/product/ProductList.jsx:200-206`)
- **Backend Origin**:
  - `backend/src/main/java/com/demandforecast/backend/service/impl/DashboardServiceImpl.java:52-61`
  - `backend/src/main/java/com/demandforecast/backend/service/impl/ProductServiceImpl.java:43-47, 125-153`
- **Value Shown**:
  - Dashboard KPI shows `₹15,029.00` while Products KPI shows `₹14,811.27` for the same underlying concept (`sum(unitCost * currentStock)`).
- **Root Cause**:
  1. **Duplicated calculation across two endpoints**: `DashboardServiceImpl.getDashboardSummary()` computes `totalInventoryValue` using `BigDecimal` over `inventoryRepo.findAll()`, whereas `ProductList.jsx` computes `totalValuation` client-side by reducing `getAllProducts()` (`Number(p.unitCost || 0) * Number(p.currentStock || 0)`).
  2. **Stale / non-synchronized client fetches**: Navigating between `/dashboard` and `/products` triggers independent fetches; any stock mutation or newly added/updated product without an `Inventory` row (or floating-point precision vs `BigDecimal`) creates drift.
  3. **Prior mid-animation snapshot**: Previously, `MetricCard` initialized `current` at `0` and animated over 900ms, so snapshots taken before animation completion also showed intermediate values.
- **Expected Relationship**: `Inventory Valuation` (Dashboard) and `Catalog Cost Value` (Products) must always equal `SUM(product.unitCost * inventory.currentStock)`.
- **Suggested Fix**: Have `ProductServiceImpl` or `DashboardServiceImpl` expose a single canonical `totalInventoryValue` calculated with `BigDecimal` in one shared service method and consume it on both pages (or keep `ProductList` synchronized via shared query cache).

---

## 2. Dashboard Internal Mismatches (Revenue vs Chart Total, Stock Alerts vs Subtitle, Tracked SKUs vs Donut)

- **Page / Component**:
  - Dashboard (`frontend/src/pages/dashboard/Dashboard.jsx:191-215, 229-243, 275-282, 315-355`)
  - Count-up animation (`frontend/src/components/ui/MetricCard.jsx:48-95`) and Donut count-up (`frontend/src/components/charts/AnalyticsCharts.jsx:239-260`)
- **Backend Origin**:
  - `backend/src/main/java/com/demandforecast/backend/service/impl/DashboardServiceImpl.java:50-75`
  - `backend/src/main/java/com/demandforecast/backend/repository/InventoryRepository.java:20-21`
- **Value Shown**:
  - `Gross Sales Revenue` KPI showing `₹8,857.36` next to chart badge `Total ₹10,742.86`; `Stock Alerts 2` next to subtitle `3 Low Stock`; `Tracked SKUs 5` while Donut center shows `4`.
- **Root Cause**:
  1. **Mid-count-up visual desync (Primary cause)**: `MetricCard` and `HealthDonutChart` previously started at `0` on mount and animated via `requestAnimationFrame` over 800–900ms, whereas static badges (`Total ₹10,742.86`, `Tracked SKUs 5`, and `lowStockCount` subtitle) rendered the final value immediately. Any screenshot or render inspection mid-animation captured mismatched numbers on the same screen.
  2. **Backend query mismatch**: In `DashboardServiceImpl.java:50`, `totalProducts` uses `productRepo.count()`, while the Donut sums `inStock + lowStock + outOfStock + overstocked` over `inventoryRepo.findAll()` (`lines 52-67`). If any `Product` lacks an `Inventory` row, `totalProducts` exceeds the Donut total. Additionally, `DashboardServiceImpl.java:74` sets `criticalAlerts = outOfStock + lowStock` while `lowStockAlerts` (`line 76`) queries `InventoryRepository.findLowStockOrCritical()` (`currentStock <= reorderPoint`), which can differ if `Inventory.status` was not re-evaluated after an edit.
- **Expected Relationship**:
  - `Gross Sales Revenue` KPI == `Monthly Historical Sales Revenue` badge `Total`.
  - `Stock Alerts` KPI == `outOfStockCount + lowStockCount` == `lowStockAlerts.length`.
  - `Tracked SKUs` == sum of Donut segments (`Healthy + Low Stock + Critical + Overstock`).
- **Suggested Fix**: Ensure every `Product` always has a corresponding `Inventory` record (DB constraint/service invariant), derive `criticalAlertsCount` and `lowStockAlerts` from the exact same predicate, and ensure `Dashboard` KPI badges/cards finish or synchronize transitions cleanly.

---

## 3. Reorder Table: High-Stock Row Displaying "Out of stock!" & "Critical"

- **Page / Component**:
  - Reorder Optimization (`frontend/src/pages/reorder/ReorderRecommendations.jsx`, `frontend/src/components/reorder/ReorderTable.jsx`)
- **Backend Origin**:
  - `backend/src/main/java/com/demandforecast/backend/service/impl/OptimizationServiceImpl.java:133-171`
  - `backend/src/main/java/com/demandforecast/backend/service/impl/ReorderServiceImpl.java:85-107`
  - `backend/src/main/java/com/demandforecast/backend/service/impl/InventoryServiceImpl.java:52-80`
- **Value Shown**:
  - A recommendation row showing `Stock / ROP` = `592 / 152` while `Reason` reads `"Out of stock! Immediate replenishment required"` and `Risk` shows `Critical`.
- **Root Cause**:
  - `OptimizationServiceImpl.generateReorderRecommendationIfNeeded` (`lines 143-168`) snapshots `urgency = CRITICAL` and `reason = "Out of stock!..."` onto the `ReorderRecommendation` database entity when `currentStock == 0`.
  - When stock is later replenished (e.g., via `InventoryServiceImpl.updateStock` to `592`), `InventoryServiceImpl` only calls `generateReorderRecommendationIfNeeded` (`line 78`, which returns early when `current > rop`) and never resolves or updates existing `PENDING` `ReorderRecommendation` rows!
  - Meanwhile, `ReorderServiceImpl.mapToResponse` (`lines 95-100`) reads **live** `inv.getCurrentStock()` (`592`) and `inv.getReorderPoint()` (`152`) from `Inventory`, mixing them with the **stale** `rec.getUrgency()` and `rec.getReason()` stored on `ReorderRecommendation`.
- **Expected Relationship**: When `currentStock > reorderPoint`, any stale `PENDING` out-of-stock recommendation should either be auto-resolved/superseded or recomputed with updated urgency and reason.
- **Suggested Fix**: In `OptimizationServiceImpl.recalculateInventoryOptimization` and `InventoryServiceImpl.updateStock`, mark open `PENDING` recommendations as resolved/dismissed (or update their `urgency`/`reason`/`recommendedQuantity`) whenever `currentStock > reorderPoint`.

---

## 4. Forecast Catalog Table: Duplicate `ELC-101` Monthly Rows & Identical `92.0%` Accuracy

- **Page / Component**:
  - AI Demand Forecast (`frontend/src/pages/forecast/ForecastView.jsx`, `frontend/src/components/forecast/ForecastTable.jsx`)
- **Backend Origin**:
  - `backend/src/main/java/com/demandforecast/backend/service/impl/ForecastServiceImpl.java:93, 126, 136, 149-161, 243-247`
- **Value Shown**:
  - Multiple `ELC-101` `MONTHLY` rows with target dates one day apart (`2027-01-12` vs `2027-01-13`), and every row displaying `92.0%` accuracy.
- **Root Cause**:
  1. **Hardcoded accuracy**: `ForecastServiceImpl.java:93` hardcodes `double errorRate = 0.08;` and line `126` computes `accuracy = Math.round((100.0 - (errorRate * 100)) * 10.0) / 10.0;`, which always produces `92.0` regardless of product, algorithm, or historical variance.
  2. **Append-only forecast saves + ungrouped query**: `ForecastServiceImpl.java:136` sets `targetDate = LocalDate.now().plusMonths(1)` and inserts a brand-new `DemandForecast` record on each run (including nightly `@Scheduled` batch runs at `02:00`), so runs on consecutive days create `2027-01-12` and `2027-01-13` rows. `getAllLatestForecasts()` (`line 244`) calls `findAllByOrderByForecastDateDesc()`, returning the entire history rather than the latest row per `(productId, targetPeriod)`.
- **Expected Relationship**: `getAllLatestForecasts()` should return at most one latest forecast per `(productId, targetPeriod)`, and `accuracyMetric` should be computed from actual backtest error (e.g., `1 - MAPE` or `1 - RMSE/mean`) over historical points.
- **Suggested Fix**: Deduplicate `getAllLatestForecasts()` by `(product.id, targetPeriod)` (or upsert in `generateForecast`), and compute `accuracyMetric` dynamically from in-sample / holdout forecast error in `ForecastServiceImpl`.
