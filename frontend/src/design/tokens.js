/**
 * Midnight Observatory Design Tokens & Re-exported Display Formatters
 */
export {
  formatMoney,
  formatInt,
  formatUnits,
  formatPercent,
  formatDelta,
  formatRange,
  formatDate,
  formatDateShort,
  formatMonth,
  formatDateTime,
  formatTime,
  formatStockRop,
  formatRelativeTime,
  sortChronologicalMonths,
  computeNiceAxis,
} from "../lib/format";

import { formatMoney, formatInt } from "../lib/format";

export const MOTION = {
  easeOutExpo: [0.16, 1, 0.3, 1],
  springSoft: { type: "spring", stiffness: 320, damping: 28 },
  springSnap: { type: "spring", stiffness: 420, damping: 32 },
  fast: 0.15,
  medium: 0.25,
  slow: 0.45,
};

export const COLORS = {
  bgBase: "var(--bg-base)",
  bgRaised: "var(--bg-raised)",
  bgOverlay: "var(--bg-overlay)",
  accent: "#C6F432",
  secondary: "#8B7CFF",
  healthy: "#34D399",
  low: "#FFB347",
  critical: "#FF6B7A",
  overstock: "#38BDF8",
  textPrimary: "var(--text-primary)",
  textSecondary: "var(--text-secondary)",
  textMuted: "var(--text-muted)",
};

export const PAGE_ACCENTS = {
  dashboard: {
    hex: "#C6F432",
    secondaryHex: "#8B7CFF",
    softBg: "bg-[var(--accent-soft)]",
    text: "text-[var(--accent-ink)]",
    border: "border-[var(--accent-border)]",
  },
  products: {
    hex: "#38BDF8",
    secondaryHex: "#8B7CFF",
    softBg: "bg-sky-400/12",
    text: "text-sky-400",
    border: "border-sky-400/25",
  },
  inventory: {
    hex: "#34D399",
    secondaryHex: "#C6F432",
    softBg: "bg-emerald-400/12",
    text: "text-[var(--status-healthy)]",
    border: "border-emerald-400/25",
  },
  sales: {
    hex: "#C6F432",
    secondaryHex: "#8B7CFF",
    softBg: "bg-[var(--accent-soft)]",
    text: "text-[var(--accent-ink)]",
    border: "border-[var(--accent-border)]",
  },
  forecasts: {
    hex: "#C6F432",
    secondaryHex: "#8B7CFF",
    softBg: "bg-[var(--accent-soft)]",
    text: "text-[var(--accent-ink)]",
    border: "border-[var(--accent-border)]",
  },
  reorders: {
    hex: "#FFB347",
    secondaryHex: "#FF6B7A",
    softBg: "bg-amber-400/12",
    text: "text-[var(--status-low)]",
    border: "border-amber-400/25",
  },
  notifications: {
    hex: "#FF6B7A",
    secondaryHex: "#FFB347",
    softBg: "bg-rose-400/12",
    text: "text-[var(--status-critical)]",
    border: "border-rose-400/25",
  },
};

export const CHART_THEME = {
  gridStroke: "rgba(156, 163, 181, 0.08)",
  tickFill: "var(--text-muted)",
  tickFontSize: 11,
  seriesPalette: ["#C6F432", "#8B7CFF", "#34D399", "#38BDF8", "#FFB347", "#FF6B7A"],
};

// Backwards-compatible aliases delegating strictly to src/lib/format.js
export const formatCurrency = (val) => formatMoney(val, { compact: false });
export const formatCompactCurrency = (val) => formatMoney(val, { compact: true });
export const formatNumber = (val) => formatInt(val);

/**
 * Subtle deterministic category hue pill styling.
 */
const CATEGORY_TONES = [
  "bg-[#8B7CFF]/10 text-[#6D5DF5] dark:text-[#A79BFF] border-[#8B7CFF]/25",
  "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25",
  "bg-emerald-500/10 text-[var(--status-healthy)] border-emerald-500/25",
  "bg-amber-500/10 text-[var(--status-low)] border-amber-500/25",
  "bg-rose-500/10 text-[var(--status-critical)] border-rose-500/25",
];

export const getCategoryTone = (name = "") => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CATEGORY_TONES[Math.abs(hash) % CATEGORY_TONES.length];
};
