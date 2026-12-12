import React from "react";
import { Navigate } from "react-router-dom";
import { Radio } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] gap-3">
        <div className="flex items-center justify-center w-11 h-11 rounded-[14px] surface-raised">
          <Radio size={20} strokeWidth={1.5} className="text-[var(--accent-ink)] animate-pulse" />
        </div>
        <p className="micro-label">Synchronizing Observatory</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
