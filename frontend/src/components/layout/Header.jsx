import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Menu,
  Search,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  TrendingUp,
  RefreshCw,
  Plus,
  Command,
  Sun,
  Moon,
  CornerDownLeft,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useLayout } from "./DashboardLayout";
import Breadcrumbs from "../ui/Breadcrumbs";
import AIStatusIndicator from "../ui/AIStatusIndicator";
import NotificationCenterModal from "../alerts/NotificationCenterModal";
import { getLowStockAlerts } from "../../services/inventoryService";

const QUICK_COMMANDS = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, group: "Navigate" },
  { label: "Products Catalog", path: "/products", icon: Package, group: "Navigate" },
  { label: "Inventory Management", path: "/inventory", icon: Boxes, group: "Navigate" },
  { label: "Sales Analytics & Orders", path: "/sales", icon: ShoppingCart, group: "Navigate" },
  { label: "AI Demand Forecast", path: "/forecasts", icon: TrendingUp, group: "Navigate" },
  { label: "Reorder Optimization", path: "/reorders", icon: RefreshCw, group: "Navigate" },
  { label: "Record New Sale Order", path: "/sales/add", icon: Plus, group: "Quick Action" },
  { label: "Add New Product", path: "/products/add", icon: Plus, group: "Quick Action", adminOnly: true },
];

const Header = ({ title, breadcrumbs, actions }) => {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { openMobileNav } = useLayout() || {};
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showCommandModal, setShowCommandModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [alertCount, setAlertCount] = useState(0);

  const profileRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    getLowStockAlerts()
      .then((res) => {
        if (active && Array.isArray(res)) {
          setAlertCount(res.length);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowCommandModal((prev) => !prev);
      }
      if (e.key === "Escape") {
        setShowCommandModal(false);
        setShowProfileMenu(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (showCommandModal) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
      setActiveIndex(0);
    } else {
      setCommandQuery("");
    }
  }, [showCommandModal]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCommands = useMemo(
    () =>
      QUICK_COMMANDS.filter((c) => {
        if (c.adminOnly && !isAdmin) return false;
        return c.label.toLowerCase().includes(commandQuery.toLowerCase());
      }),
    [commandQuery, isAdmin]
  );

  const groupedCommands = useMemo(() => {
    const groups = {};
    filteredCommands.forEach((cmd, idx) => {
      if (!groups[cmd.group]) groups[cmd.group] = [];
      groups[cmd.group].push({ ...cmd, flatIndex: idx });
    });
    return groups;
  }, [filteredCommands]);

  const handleCommandKeyDown = (e) => {
    if (filteredCommands.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % filteredCommands.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredCommands[activeIndex];
      if (target) {
        setShowCommandModal(false);
        navigate(target.path);
      }
    }
  };

  const initials =
    `${user?.firstName?.charAt(0) || ""}${user?.lastName?.charAt(0) || ""}`.trim() ||
    user?.username?.charAt(0)?.toUpperCase() ||
    "U";

  const resolvedBreadcrumbs =
    breadcrumbs && breadcrumbs.length > 0
      ? breadcrumbs
      : [{ label: "DemandOpt AI", to: "/dashboard" }, { label: title }];

  return (
    <>
      <header className="sticky top-0 z-20 h-16 bg-[var(--bg-glass)] backdrop-blur-md border-b border-[var(--border-subtle)] px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Mobile Trigger + Breadcrumb / Page Context */}
        <div className="flex items-center gap-3 min-w-0">
          {openMobileNav && (
            <button
              type="button"
              onClick={openMobileNav}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-overlay)] transition-colors cursor-pointer"
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
          )}

          <div className="min-w-0">
            <Breadcrumbs items={resolvedBreadcrumbs} />
            <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate mt-0.5">
              {title}
            </p>
          </div>
        </div>

        {/* Right: Quick Jump, AI Status, Theme Toggle, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Quick Jump Trigger (unchanged position) */}
          <button
            type="button"
            onClick={() => setShowCommandModal(true)}
            aria-label="Open quick jump command palette"
            className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-[10px] bg-[var(--bg-raised)] hover:bg-[var(--bg-overlay)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.16)] text-xs text-[var(--text-secondary)] transition-colors cursor-pointer min-w-[205px] justify-between"
          >
            <span className="flex items-center gap-2">
              <Search size={13} strokeWidth={1.5} className="text-[var(--text-muted)]" />
              <span>Quick jump...</span>
            </span>
            <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-overlay)] border border-[var(--border-strong)] border-b-2 rounded-[6px]">
              <Command size={10} strokeWidth={1.5} />K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setShowCommandModal(true)}
            aria-label="Quick search"
            className="md:hidden p-2 rounded-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-overlay)] transition-colors cursor-pointer"
          >
            <Search size={16} strokeWidth={1.5} />
          </button>

          <div className="hidden xl:block">
            <AIStatusIndicator label="AI Engine Active" />
          </div>

          {actions && <div className="hidden sm:flex items-center gap-2">{actions}</div>}

          {/* Theme Toggle with circular reveal */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="p-2 rounded-[10px] bg-[var(--bg-raised)] hover:bg-[var(--bg-overlay)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun size={16} strokeWidth={1.5} />
            ) : (
              <Moon size={16} strokeWidth={1.5} />
            )}
          </button>

          {/* Notification Bell (single bounce on count update) */}
          <button
            type="button"
            onClick={() => setShowNotifications(true)}
            aria-label="Open notifications and alerts"
            title="Alerts & Notification Center"
            className="relative p-2 rounded-[10px] bg-[var(--bg-raised)] hover:bg-[var(--bg-overlay)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--status-critical)] transition-colors cursor-pointer"
          >
            <Bell size={16} strokeWidth={1.5} />
            {alertCount > 0 && (
              <motion.span
                key={alertCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--status-critical)] text-[#07090F] text-[10px] num font-bold flex items-center justify-center"
              >
                {alertCount > 9 ? "9+" : alertCount}
              </motion.span>
            )}
          </button>

          {/* Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setShowProfileMenu((prev) => !prev)}
              aria-label="Account menu"
              className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-[10px] bg-[var(--bg-raised)] hover:bg-[var(--bg-overlay)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[var(--bg-overlay)] border border-[var(--border-strong)] text-[var(--accent-ink)] font-mono text-xs font-semibold flex items-center justify-center uppercase">
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-medium text-[var(--text-primary)] leading-tight">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-[10px] font-mono text-[var(--text-muted)] leading-tight">
                  {isAdmin ? "Admin" : "Manager"}
                </p>
              </div>
              <ChevronDown size={13} strokeWidth={1.5} className="text-[var(--text-muted)] hidden sm:block" />
            </button>

            <AnimatePresence>
              {showProfileMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-2 w-56 rounded-[14px] surface-overlay backdrop-blur-md overflow-hidden z-40"
                >
                  <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)]/80">
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-[11px] font-mono text-[var(--text-secondary)] truncate mt-0.5">
                      @{user?.username} · {isAdmin ? "ROLE_ADMIN" : "MANAGER"}
                    </p>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        setShowNotifications(true);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Bell size={14} strokeWidth={1.5} className="text-[var(--status-critical)]" />
                        Notification Center
                      </span>
                      {alertCount > 0 && (
                        <span className="text-[10px] num font-semibold px-1.5 py-0.5 rounded-[6px] bg-rose-400/15 text-[var(--status-critical)]">
                          {alertCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-[8px] text-xs font-medium text-[var(--status-critical)] hover:bg-rose-400/10 transition-colors cursor-pointer"
                    >
                      <LogOut size={14} strokeWidth={1.5} />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Command Palette with grouped results & keyboard navigation */}
      <AnimatePresence>
        {showCommandModal && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4"
            role="dialog"
            aria-modal="true"
            aria-label="Quick command palette"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCommandModal(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-lg surface-overlay rounded-[18px] overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)]">
                <Search size={15} strokeWidth={1.5} className="text-[var(--accent-ink)] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={commandQuery}
                  onChange={(e) => {
                    setCommandQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleCommandKeyDown}
                  placeholder="Jump to page or action..."
                  className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
                />
                <kbd className="text-[10px] font-mono text-[var(--text-muted)] px-1.5 py-0.5 rounded-[6px] bg-[var(--bg-overlay)] border border-[var(--border-strong)] border-b-2">
                  ESC
                </kbd>
              </div>

              <div className="max-h-80 overflow-y-auto p-2 space-y-3">
                {filteredCommands.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] text-center py-8">
                    No matching destinations.
                  </p>
                ) : (
                  Object.entries(groupedCommands).map(([groupName, groupItems]) => (
                    <div key={groupName}>
                      <div className="px-3 py-1 micro-label">{groupName}</div>
                      <div className="space-y-0.5">
                        {groupItems.map((cmd) => {
                          const Icon = cmd.icon;
                          const isSelected = cmd.flatIndex === activeIndex;
                          return (
                            <button
                              key={cmd.path}
                              type="button"
                              onMouseEnter={() => setActiveIndex(cmd.flatIndex)}
                              onClick={() => {
                                setShowCommandModal(false);
                                navigate(cmd.path);
                              }}
                              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] text-sm transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-[var(--accent-soft)] text-[var(--text-primary)] border border-[var(--accent-border)]"
                                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                              }`}
                            >
                              <span className="flex items-center gap-3">
                                <Icon
                                  size={15}
                                  strokeWidth={1.5}
                                  className={
                                    isSelected
                                      ? "text-[var(--accent-ink)]"
                                      : "text-[var(--text-muted)]"
                                  }
                                />
                                <span>{cmd.label}</span>
                              </span>
                              {isSelected && (
                                <CornerDownLeft
                                  size={13}
                                  strokeWidth={1.5}
                                  className="text-[var(--accent-ink)]"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-raised)]/80 flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notification Center Modal */}
      <NotificationCenterModal
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </>
  );
};

export default Header;
