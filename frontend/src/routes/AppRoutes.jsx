import React, { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import DashboardLayout from "../components/layout/DashboardLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Dashboard from "../pages/dashboard/Dashboard";
import ProductList from "../pages/product/ProductList";
import AddProduct from "../pages/product/AddProduct";
import EditProduct from "../pages/product/EditProduct";
import InventoryList from "../pages/inventory/InventoryList";
import SalesList from "../pages/sale/SalesList";
import AddSale from "../pages/sale/AddSale";
import ForecastView from "../pages/forecast/ForecastView";
import ReorderRecommendations from "../pages/reorder/ReorderRecommendations";
import NotFound from "../pages/NotFound";

const ROUTE_TITLES = [
  { prefix: "/login", title: "Sign In — DemandOpt AI" },
  { prefix: "/register", title: "Create Account — DemandOpt AI" },
  { prefix: "/dashboard", title: "Dashboard — DemandOpt AI" },
  { prefix: "/products/add", title: "Add Product — DemandOpt AI" },
  { prefix: "/products/edit", title: "Edit Product — DemandOpt AI" },
  { prefix: "/products", title: "Products — DemandOpt AI" },
  { prefix: "/inventory", title: "Inventory Management — DemandOpt AI" },
  { prefix: "/sales/add", title: "Record Sale — DemandOpt AI" },
  { prefix: "/sales", title: "Sales Analytics — DemandOpt AI" },
  { prefix: "/forecasts", title: "AI Demand Forecast — DemandOpt AI" },
  { prefix: "/reorders", title: "Reorder Optimization — DemandOpt AI" },
];

const RouteTitleSync = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const match = ROUTE_TITLES.find((r) => pathname.startsWith(r.prefix));
    document.title = match ? match.title : "DemandOpt AI — Inventory Observatory";
  }, [pathname]);
  return null;
};

const AppRoutes = () => {
  return (
    <>
      <RouteTitleSync />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Application Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          {/* Product routes */}
          <Route path="products" element={<ProductList />} />
          <Route
            path="products/add"
            element={
              <ProtectedRoute requireAdmin>
                <AddProduct />
              </ProtectedRoute>
            }
          />
          <Route
            path="products/edit/:id"
            element={
              <ProtectedRoute requireAdmin>
                <EditProduct />
              </ProtectedRoute>
            }
          />

          {/* Inventory routes */}
          <Route path="inventory" element={<InventoryList />} />

          {/* Sales routes */}
          <Route path="sales" element={<SalesList />} />
          <Route path="sales/add" element={<AddSale />} />

          {/* Forecasting & Reorder routes */}
          <Route path="forecasts" element={<ForecastView />} />
          <Route path="reorders" element={<ReorderRecommendations />} />
        </Route>

        {/* Custom 404 Observatory Screen */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default AppRoutes;
