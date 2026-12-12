/**
 * Midnight Observatory Design Tokens & Formatting Utilities
 */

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
    hex: "#38BDF8",
    secondaryHex: "#8B7CFF",
    softBg: "bg-sky-400/12",
    text: "text-[var(--status-overstock)]",
    border: "border-sky-400/25",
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

const inrFormatter0 = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrFormatter2 = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactInrFormatter = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  compactDisplay: "short",
  maximumFractionDigits: 1,
});

const intFormatter = new Intl.NumberFormat("en-IN");

export const formatCurrency = (val, decimals = 2) => {
  const num = Number(val || 0);
  return decimals === 0 ? inrFormatter0.format(num) : inrFormatter2.format(num);
};

export const formatCurrencyNumber = (val, decimals = 2) => {
  const num = Number(val || 0);
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const formatCompactCurrency = (val) => {
  const num = Number(val || 0);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  if (num >= 1000) return `₹${compactInrFormatter.format(num)}`;
  return `₹${num.toFixed(0)}`;
};

export const formatNumber = (val) => intFormatter.format(Number(val || 0));

/**
 * Relative human-readable time helper for date hover tooltips.
 */
export const formatRelativeTime = (dateInput) => {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);
  const diffDays = Math.round((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "1 day ago";
  if (diffDays > 1 && diffDays < 30) return `${diffDays} days ago`;
  if (diffDays >= 30 && diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} month${months > 1 ? "s" : ""} ago`;
  }
  if (diffDays < 0) {
    const ahead = Math.abs(diffDays);
    return ahead === 1 ? "Tomorrow" : `In ${ahead} days`;
  }
  return date.toLocaleDateString("en-IN", { dateStyle: "medium" });
};

/**
 * Chronologically sort month labels like "Sep 2026", "Oct 2026", "Dec 2026".
 */
export const sortChronologicalMonths = (items = [], key = "month") => {
  return [...items].sort((a, b) => {
    const ta = Date.parse(`1 ${a[key]}`);
    const tb = Date.parse(`1 ${b[key]}`);
    if (!Number.isNaN(ta) && !Number.isNaN(tb)) return ta - tb;
    return String(a[key]).localeCompare(String(b[key]));
  });
};

/**
 * Subtle deterministic category hue pill styling.
 */
const CATEGORY_TONES = [
  "bg-[#8B7CFF]/10 text-[#A79BFF] border-[#8B7CFF]/25",
  "bg-sky-400/10 text-sky-400 border-sky-400/25",
  "bg-emerald-400/10 text-[var(--status-healthy)] border-emerald-400/25",
  "bg-amber-400/10 text-[var(--status-low)] border-amber-400/25",
  "bg-rose-400/10 text-[var(--status-critical)] border-rose-400/25",
];

export const getCategoryTone = (name = "") => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CATEGORY_TONES[Math.abs(hash) % CATEGORY_TONES.length];
};
