/**
 * Midnight Intelligence Design System Tokens
 * Shared color tokens, page accents, and chart themes for DemandOpt AI.
 */

export const COLORS = {
  appBg: "#080B16",
  sidebarBg: "#0D1222",
  cardBg: "#131A2B",
  cardElevated: "#192238",
  border: "rgba(255, 255, 255, 0.075)",
  borderStrong: "rgba(255, 255, 255, 0.14)",
  primary: "#7957FF",
  primaryHover: "#9177FF",
  aiCyan: "#42D6FF",
  success: "#26D99A",
  warning: "#FFB84D",
  danger: "#FF647C",
  textPrimary: "#F4F5FF",
  textSecondary: "#9BA6BD",
  textMuted: "#69758D",
};

export const PAGE_ACCENTS = {
  dashboard: {
    name: "violet",
    hex: "#7957FF",
    secondaryHex: "#6366F1",
    softBg: "bg-[#7957FF]/12",
    text: "text-[#9177FF]",
    border: "border-[#7957FF]/30",
    glow: "from-[#7957FF]/15 via-[#6366F1]/5 to-transparent",
    ring: "focus:ring-[#7957FF]/40",
    indicator: "bg-[#7957FF]",
  },
  products: {
    name: "blue",
    hex: "#3B82F6",
    secondaryHex: "#60A5FA",
    softBg: "bg-blue-500/12",
    text: "text-blue-400",
    border: "border-blue-500/30",
    glow: "from-blue-500/15 via-blue-500/5 to-transparent",
    ring: "focus:ring-blue-500/40",
    indicator: "bg-blue-400",
  },
  inventory: {
    name: "emerald",
    hex: "#26D99A",
    secondaryHex: "#10B981",
    softBg: "bg-[#26D99A]/12",
    text: "text-[#26D99A]",
    border: "border-[#26D99A]/30",
    glow: "from-[#26D99A]/15 via-[#26D99A]/5 to-transparent",
    ring: "focus:ring-[#26D99A]/40",
    indicator: "bg-[#26D99A]",
  },
  sales: {
    name: "sky",
    hex: "#38BDF8",
    secondaryHex: "#0EA5E9",
    softBg: "bg-sky-400/12",
    text: "text-sky-400",
    border: "border-sky-400/30",
    glow: "from-sky-400/15 via-sky-400/5 to-transparent",
    ring: "focus:ring-sky-400/40",
    indicator: "bg-sky-400",
  },
  forecasts: {
    name: "cyan",
    hex: "#42D6FF",
    secondaryHex: "#22D3EE",
    softBg: "bg-[#42D6FF]/12",
    text: "text-[#42D6FF]",
    border: "border-[#42D6FF]/30",
    glow: "from-[#42D6FF]/15 via-[#42D6FF]/5 to-transparent",
    ring: "focus:ring-[#42D6FF]/40",
    indicator: "bg-[#42D6FF]",
  },
  reorders: {
    name: "amber",
    hex: "#FFB84D",
    secondaryHex: "#F59E0B",
    softBg: "bg-[#FFB84D]/12",
    text: "text-[#FFB84D]",
    border: "border-[#FFB84D]/30",
    glow: "from-[#FFB84D]/15 via-[#FFB84D]/5 to-transparent",
    ring: "focus:ring-[#FFB84D]/40",
    indicator: "bg-[#FFB84D]",
  },
  notifications: {
    name: "rose",
    hex: "#FF647C",
    secondaryHex: "#F43F5E",
    softBg: "bg-[#FF647C]/12",
    text: "text-[#FF647C]",
    border: "border-[#FF647C]/30",
    glow: "from-[#FF647C]/15 via-[#FF647C]/5 to-transparent",
    ring: "focus:ring-[#FF647C]/40",
    indicator: "bg-[#FF647C]",
  },
};

export const CHART_THEME = {
  gridStroke: "rgba(255, 255, 255, 0.05)",
  axisStroke: "rgba(255, 255, 255, 0.09)",
  tickFill: "#69758D",
  tickFontSize: 11,
  tooltipBg: "#192238",
  tooltipBorder: "rgba(255, 255, 255, 0.12)",
  seriesPalette: ["#7957FF", "#42D6FF", "#26D99A", "#38BDF8", "#FFB84D", "#FF647C"],
};

export const formatCurrency = (val, decimals = 2) => {
  const num = Number(val || 0);
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
};

export const formatCompactCurrency = (val) => {
  const num = Number(val || 0);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
  return `₹${num.toFixed(0)}`;
};

export const formatNumber = (val) => Number(val || 0).toLocaleString("en-IN");
