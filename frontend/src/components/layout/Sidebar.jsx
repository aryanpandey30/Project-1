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
      },
      {
        name: "Inventory Stock",
        path: "/inventory",
        icon: Boxes,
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
      },
      {
        name: "AI Demand Forecast",
        path: "/forecasts",
        icon: TrendingUp,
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
      },
    ],
  },
];

const BrandMark = () => (
  <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="var(--bg-overlay)" stroke="var(--border-strong)" strokeWidth="1" />
    <circle cx="16" cy="16" r="9.5" fill="none" stroke="var(--text-muted)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 2" />
    <path d="M8 21 L13 17 L17 18.5 L24 11" fill="none" stroke="var(--accent-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="24" cy="11" r="2.2" fill="var(--accent-ink)" />
  </svg>
);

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
    <div className="flex flex-col h-full bg-[var(--bg-sidebar)] text-[var(--text-secondary)] border-r border-[var(--border-subtle)] select-none">
      {/* Brand Header */}
      <div
        className={`h-16 flex items-center border-b border-[var(--border-subtle)] shrink-0 ${
          collapsed && !isMobile ? "justify-center px-3" : "justify-between px-4"
        }`}
      >
        <NavLink
          to="/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-3 min-w-0 group"
        >
          <BrandMark />

          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm text-[var(--text-primary)] tracking-tight truncate">
                  DemandOpt
                </span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-[6px] bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                Observatory
              </p>
            </div>
          )}
        </NavLink>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-[8px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-overlay)] transition-colors cursor-pointer"
          >
            <X size={17} strokeWidth={1.5} />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-[8px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-overlay)] transition-colors cursor-pointer"
            >
              <PanelLeftClose size={15} strokeWidth={1.5} />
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
            className="p-2 rounded-[8px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-overlay)] transition-colors cursor-pointer"
          >
            <PanelLeftOpen size={15} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav
        aria-label="Primary Navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-6"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] opacity-75">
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
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={isMobile ? "mobileNavActive" : "desktopNavActive"}
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-[10px] bg-[var(--bg-overlay)] border border-[var(--border-strong)] shadow-[var(--inner-highlight)]"
                      />
                    )}

                    {isActive && (!collapsed || isMobile) && (
                      <motion.span
                        layoutId={isMobile ? "mobileNavBar" : "desktopNavBar"}
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="relative z-10 w-[3px] h-4 rounded-full bg-[var(--accent)] -ml-1"
                      />
                    )}

                    <Icon
                      size={16}
                      strokeWidth={1.5}
                      className={`relative z-10 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                        isActive
                          ? "text-[var(--accent-ink)]"
                          : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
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
      <div className="p-3 border-t border-[var(--border-subtle)] space-y-2.5 shrink-0">
        <div
          className={`flex items-center ${
            collapsed && !isMobile ? "justify-center" : "gap-3 px-2 py-1.5"
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-[var(--bg-overlay)] border border-[var(--border-strong)] text-[var(--accent-ink)] flex items-center justify-center font-mono font-semibold text-xs uppercase shrink-0">
            {initials}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                {user?.role === "ROLE_ADMIN" ? "Administrator" : "Inventory Manager"}
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={logout}
          title="Sign Out"
          aria-label="Sign Out"
          className={`w-full flex items-center justify-center gap-2 ${
            collapsed && !isMobile ? "px-2 py-2" : "px-3 py-2"
          } text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--status-critical)] hover:bg-rose-400/10 rounded-[10px] border border-[var(--border-subtle)] hover:border-rose-400/30 transition-colors cursor-pointer`}
        >
          <LogOut size={15} strokeWidth={1.5} />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
};

const Sidebar = ({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) => {
  return (
    <>
      {/* Desktop Sticky Sidebar with smooth spring collapse (280ms) */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ type: "spring", stiffness: 320, damping: 32, duration: 0.28 }}
        className="hidden lg:block sticky top-0 h-screen shrink-0 z-30 overflow-hidden"
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
        />
      </motion.aside>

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
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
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
