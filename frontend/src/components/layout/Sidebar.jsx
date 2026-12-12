import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  TrendingUp,
  RefreshCw,
  LogOut,
  BrainCircuit,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
        accentDot: "bg-[#7957FF]",
      },
    ],
  },
  {
    label: "Catalog",
    items: [
      {
        name: "Products",
        path: "/products",
        icon: Package,
        accentDot: "bg-blue-400",
      },
      {
        name: "Inventory Stock",
        path: "/inventory",
        icon: Boxes,
        accentDot: "bg-[#26D99A]",
      },
    ],
  },
  {
    label: "Analytics",
    items: [
      {
        name: "Sales Records",
        path: "/sales",
        icon: ShoppingCart,
        accentDot: "bg-sky-400",
      },
      {
        name: "AI Demand Forecast",
        path: "/forecasts",
        icon: TrendingUp,
        accentDot: "bg-[#42D6FF]",
      },
    ],
  },
  {
    label: "Intelligence",
    items: [
      {
        name: "Reorder Optimization",
        path: "/reorders",
        icon: RefreshCw,
        accentDot: "bg-[#FFB84D]",
      },
    ],
  },
];

const SidebarContent = ({
  collapsed = false,
  onToggleCollapse,
  onCloseMobile,
  isMobile = false,
}) => {
  const { logout, user } = useAuth();
  const location = useLocation();

  const initials =
    `${user?.firstName?.charAt(0) || ""}${user?.lastName?.charAt(0) || ""}`.trim() ||
    user?.username?.charAt(0)?.toUpperCase() ||
    "U";

  return (
    <div className="flex flex-col h-full bg-[#0D1222] text-[#9BA6BD] border-r border-white/[0.075] select-none">
      {/* Brand Header */}
      <div
        className={`h-16 flex items-center border-b border-white/[0.075] shrink-0 ${
          collapsed && !isMobile ? "justify-center px-3" : "justify-between px-4"
        }`}
      >
        <NavLink
          to="/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-3 min-w-0 group"
        >
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#7957FF] to-[#5B3FD9] text-white shadow-[0_4px_14px_rgba(121,87,255,0.4)] shrink-0">
            <BrainCircuit size={19} />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#42D6FF] border-2 border-[#0D1222]" />
          </div>

          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm text-[#F4F5FF] tracking-tight truncate">
                  DemandOpt
                </span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#42D6FF]/15 text-[#42D6FF] border border-[#42D6FF]/25">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-[#69758D] truncate">
                Inventory Intelligence
              </p>
            </div>
          )}
        </NavLink>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-[#9BA6BD] hover:text-[#F4F5FF] hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-lg text-[#69758D] hover:text-[#F4F5FF] hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <PanelLeftClose size={16} />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && !isMobile && (
        <div className="px-3 pt-3 flex justify-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="p-2 rounded-lg text-[#69758D] hover:text-[#F4F5FF] hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <PanelLeftOpen size={16} />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav
        aria-label="Primary Navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#69758D]">
                {group.label}
              </div>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.path ||
                  location.pathname.startsWith(`${item.path}/`);

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onCloseMobile}
                    title={collapsed && !isMobile ? item.name : undefined}
                    className={`relative group flex items-center ${
                      collapsed && !isMobile
                        ? "justify-center px-2 py-2.5"
                        : "gap-3 px-3 py-2.5"
                    } rounded-[10px] text-[13px] font-medium transition-colors duration-150 ${
                      isActive
                        ? "text-[#F4F5FF]"
                        : "text-[#9BA6BD] hover:text-[#F4F5FF] hover:bg-white/[0.04]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={isMobile ? "mobileNavActive" : "desktopNavActive"}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-[10px] bg-[#7957FF]/14 border border-[#7957FF]/30"
                      />
                    )}

                    {isActive && (!collapsed || isMobile) && (
                      <span
                        className={`relative z-10 w-1 h-4 rounded-full ${item.accentDot} -ml-1`}
                      />
                    )}

                    <Icon
                      size={17}
                      className={`relative z-10 shrink-0 transition-colors ${
                        isActive
                          ? "text-[#9177FF]"
                          : "text-[#69758D] group-hover:text-[#9BA6BD]"
                      }`}
                    />

                    {(!collapsed || isMobile) && (
                      <span className="relative z-10 truncate">{item.name}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-white/[0.075] bg-[#080B16]/40 space-y-2.5 shrink-0">
        <div
          className={`flex items-center ${
            collapsed && !isMobile ? "justify-center" : "gap-3 px-2 py-1.5"
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7957FF]/30 to-[#42D6FF]/20 border border-[#7957FF]/40 text-[#F4F5FF] flex items-center justify-center font-semibold text-xs uppercase shrink-0">
            {initials}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#F4F5FF] truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[11px] font-mono text-[#69758D] truncate">
                {user?.role === "ROLE_ADMIN" ? "Administrator" : "Inventory Manager"}
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={logout}
          title="Sign Out"
          className={`w-full flex items-center justify-center gap-2 ${
            collapsed && !isMobile ? "px-2 py-2" : "px-3 py-2"
          } text-xs font-medium text-[#9BA6BD] hover:text-[#FF647C] hover:bg-[#FF647C]/10 rounded-[10px] border border-white/[0.06] hover:border-[#FF647C]/30 transition-colors cursor-pointer`}
        >
          <LogOut size={15} />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
};

const Sidebar = ({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) => {
  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-[width] duration-200 ease-out z-30 ${
          collapsed ? "w-[76px]" : "w-[256px]"
        }`}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
        />
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#04060E]/80 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl"
            >
              <SidebarContent isMobile onCloseMobile={onCloseMobile} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
