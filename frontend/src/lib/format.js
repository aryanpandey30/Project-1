/**
 * Single Source of Truth for Display Formatting (Numbers, Currency, Units, Dates, Ranges).
 * Raw values remain untouched in state/API layers; formatting happens strictly at display edges.
 */

export const FALLBACK_DASH = "—";
export const TRUE_MINUS = "\u2212"; // U+2212
export const EN_DASH = "\u2013"; // U+2013
export const THIN_SPACE = "\u2009"; // U+2009

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const inrCurrencyFull = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrNumberFull = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrIntFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

function isValidNumber(value) {
  if (value === null || value === undefined || value === "") return false;
  const num = Number(value);
  return Number.isFinite(num);
}

function stripTrailingZeroDecimal(str) {
  return str.endsWith(".0") ? str.slice(0, -2) : str;
}

/**
 * Format INR currency.
 * - compact=false: ₹15,029.00 (always 2 decimals, en-IN grouping, true minus U+2212)
 * - compact=true: ₹15K, ₹1.2L, ₹1.5Cr (max 1 decimal, no trailing .0)
 */
export function formatMoney(value, { compact = false } = {}) {
  if (!isValidNumber(value)) return FALLBACK_DASH;
  const num = Number(value);
  const sign = num < 0 ? TRUE_MINUS : "";
  const abs = Math.abs(num);

  if (!compact) {
    return `${sign}₹${inrNumberFull.format(abs)}`;
  }

  if (abs >= 10000000) {
    const val = stripTrailingZeroDecimal((abs / 10000000).toFixed(1));
    return `${sign}₹${val}Cr`;
  }
  if (abs >= 100000) {
    const val = stripTrailingZeroDecimal((abs / 100000).toFixed(1));
    return `${sign}₹${val}L`;
  }
  if (abs >= 1000) {
    const val = stripTrailingZeroDecimal((abs / 1000).toFixed(1));
    return `${sign}₹${val}K`;
  }
  return `${sign}₹${inrIntFormatter.format(Math.round(abs))}`;
}

/**
 * Split formatted money into { sign, symbol, amount } for uniform <Money /> rendering.
 */
export function splitMoneyParts(value, { compact = false } = {}) {
  if (!isValidNumber(value)) {
    return { valid: false, sign: "", symbol: "", amount: FALLBACK_DASH };
  }
  const num = Number(value);
  const sign = num < 0 ? TRUE_MINUS : "";
  const formattedAbs = formatMoney(Math.abs(num), { compact });
  // formattedAbs begins with "₹"
  return {
    valid: true,
    sign,
    symbol: "₹",
    amount: formattedAbs.slice(1),
  };
}

/**
 * Format integer with Indian (en-IN) grouping, 0 decimals, and true minus.
 */
export function formatInt(value) {
  if (!isValidNumber(value)) return FALLBACK_DASH;
  const num = Math.round(Number(value));
  if (num === 0) return "0";
  const sign = num < 0 ? TRUE_MINUS : "";
  return `${sign}${inrIntFormatter.format(Math.abs(num))}`;
}

/**
 * Format unit quantities with singular/plural ("1 unit" / "47 units").
 * When signed=true, formats "+592 units" or "−12 units".
 */
export function formatUnits(value, { signed = false } = {}) {
  const parts = splitUnitsParts(value, { signed });
  if (!parts.valid) return FALLBACK_DASH;
  return `${parts.numStr} ${parts.unitLabel}`;
}

export function splitUnitsParts(value, { signed = false } = {}) {
  if (!isValidNumber(value)) {
    return { valid: false, numStr: FALLBACK_DASH, unitLabel: "" };
  }
  const rounded = Math.round(Number(value));
  const abs = Math.abs(rounded);
  const unitLabel = abs === 1 ? "unit" : "units";

  let prefix = "";
  if (rounded < 0) prefix = TRUE_MINUS;
  else if (signed && rounded > 0) prefix = "+";

  return {
    valid: true,
    numStr: `${prefix}${inrIntFormatter.format(abs)}`,
    unitLabel,
  };
}

/**
 * Format percentage ALWAYS with 1 decimal (e.g., 40.0%, 92.0%, +28.6%, −4.2%).
 */
export function formatPercent(value, { signed = false } = {}) {
  if (!isValidNumber(value)) return FALLBACK_DASH;
  const num = Number(value);
  const absFixed = Math.abs(num).toFixed(1);
  if (Math.abs(num) < 0.05) {
    return "0.0%";
  }
  const sign = num < 0 ? TRUE_MINUS : signed && num > 0 ? "+" : "";
  return `${sign}${absFixed}%`;
}

/**
 * Format signed delta with signDisplay "exceptZero" and true minus U+2212.
 */
export function formatDelta(value, { suffix = "%", decimals = 1 } = {}) {
  if (!isValidNumber(value)) return FALLBACK_DASH;
  const num = Number(value);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    signDisplay: "exceptZero",
  }).format(num);
  const normalized = formatted.replace("-", TRUE_MINUS);
  return `${normalized}${suffix}`;
}

/**
 * Format inclusive range using en dash without spaces ("40–54" or "40–54 units").
 */
export function formatRange(a, b, unit) {
  if (!isValidNumber(a) || !isValidNumber(b)) return FALLBACK_DASH;
  const minVal = formatInt(a);
  const maxVal = formatInt(b);
  if (!unit) return `${minVal}${EN_DASH}${maxVal}`;
  const absMax = Math.abs(Math.round(Number(b)));
  const resolvedUnit = unit === "unit" || unit === "units" ? (absMax === 1 ? "unit" : "units") : unit;
  return `${minVal}${EN_DASH}${maxVal} ${resolvedUnit}`;
}

/**
 * Parse Date safely from ISO date ("YYYY-MM-DD"), ISO datetime, Date object, or "Mon YYYY".
 */
function parseDateInput(input) {
  if (input === null || input === undefined || input === "") return null;
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input;
  }
  const str = String(input).trim();
  // Handle "YYYY-MM-DD" in local calendar without timezone day-shift
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (isoDateMatch) {
    const [, y, m, d] = isoDateMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }
  // Handle "Mon YYYY" like "Sep 2026"
  const monYearMatch = /^([A-Za-z]{3})\s+(\d{4})$/.exec(str);
  if (monYearMatch) {
    const mIdx = MONTHS_SHORT.findIndex(
      (m) => m.toLowerCase() === monYearMatch[1].toLowerCase()
    );
    if (mIdx >= 0) {
      return new Date(Number(monYearMatch[2]), mIdx, 1);
    }
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Day-first Indian convention: "10 Dec 2026"
 */
export function formatDate(d) {
  const date = parseDateInput(d);
  if (!date) return FALLBACK_DASH;
  const day = date.getDate();
  const mon = MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${mon} ${year}`;
}

/**
 * Daily chart axis: "10 Dec"
 */
export function formatDateShort(d) {
  const date = parseDateInput(d);
  if (!date) return FALLBACK_DASH;
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

/**
 * Monthly chart axis: "Dec 2026"
 */
export function formatMonth(d) {
  const date = parseDateInput(d);
  if (!date) return FALLBACK_DASH;
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Date + 24h time: "10 Dec 2026, 14:05"
 */
export function formatDateTime(d) {
  const date = parseDateInput(d);
  if (!date) return FALLBACK_DASH;
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${formatDate(date)}, ${hh}:${mm}`;
}

/**
 * Time only: "14:05"
 */
export function formatTime(d) {
  const date = parseDateInput(d);
  if (!date) return FALLBACK_DASH;
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

/**
 * Stock / ROP pair with thin spaces around slash: "592 / 152"
 */
export function formatStockRop(stock, rop) {
  if (!isValidNumber(stock) && !isValidNumber(rop)) return FALLBACK_DASH;
  return `${formatInt(stock)}${THIN_SPACE}/${THIN_SPACE}${formatInt(rop)}`;
}

/**
 * Relative time tooltip helper ("3 days ago", "Today", "In 30 days").
 */
export function formatRelativeTime(d) {
  const date = parseDateInput(d);
  if (!date) return "";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday - startOfTarget) / (1000 * 60 * 60 * 24));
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
  return formatDate(date);
}

/**
 * Compute "nice" round axis ticks starting at 0 using steps of 1, 2, 2.5, 5 × 10^n.
 * Produces 4–5 clean round ticks (never awkward ₹650 / ₹1.3K / ₹2.6K ticks).
 */
export function computeNiceAxis(maxValue, targetIntervals = 4) {
  const rawMax = Number(maxValue || 0);
  if (!Number.isFinite(rawMax) || rawMax <= 0) {
    return { domain: [0, 100], ticks: [0, 25, 50, 75, 100] };
  }

  const roughStep = rawMax / targetIntervals;
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const residual = roughStep / magnitude;

  let niceFraction;
  if (residual <= 1) niceFraction = 1;
  else if (residual <= 2) niceFraction = 2;
  else if (residual <= 2.5) niceFraction = 2.5;
  else if (residual <= 5) niceFraction = 5;
  else niceFraction = 10;

  const step = niceFraction * magnitude;
  const niceMax = Math.ceil(rawMax / step) * step;

  const ticks = [];
  for (let v = 0; v <= niceMax + step * 0.001; v += step) {
    ticks.push(Math.round(v * 1000) / 1000);
  }

  return {
    domain: [0, niceMax],
    ticks,
  };
}

/**
 * Chronologically sort month-labeled datasets ("Sep 2026" -> "Dec 2026").
 */
export function sortChronologicalMonths(items = [], key = "month") {
  return [...items].sort((a, b) => {
    const da = parseDateInput(a[key]);
    const db = parseDateInput(b[key]);
    if (da && db) return da.getTime() - db.getTime();
    return String(a[key]).localeCompare(String(b[key]));
  });
}

export function formatInputDate(d = new Date()) {
  const date = parseDateInput(d);
  if (!date) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatCsvDecimal(value, decimals = 2) {
  if (!isValidNumber(value)) return "0.00";
  return Number(value).toFixed(decimals);
}

// Keep reference to full Intl currency helper for verification
export { inrCurrencyFull };
