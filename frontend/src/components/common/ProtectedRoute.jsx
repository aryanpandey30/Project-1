import React from "react";
import { Navigate } from "react-router-dom";
import { BrainCircuit } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#080B16] text-[#F4F5FF] gap-3">
        <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-[#131A2B] border border-[#7957FF]/30">
          <BrainCircuit size={22} className="text-[#9177FF] animate-pulse" />
        </div>
        <p className="text-xs font-mono text-[#9BA6BD] tracking-wider uppercase">
          Initializing DemandOpt AI...
        </p>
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
