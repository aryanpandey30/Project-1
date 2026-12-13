import React from "react";
import {
  FALLBACK_DASH,
  THIN_SPACE,
  splitMoneyParts,
  splitUnitsParts,
  formatInt,
  formatPercent,
  formatDelta,
  formatRange,
  formatDate,
  formatDateShort,
  formatMonth,
  formatDateTime,
  formatStockRop,
  formatRelativeTime,
} from "../../lib/format";

/**
 * Uniform Currency Display:
 * Same baseline, ₹ at 0.72em and 70% opacity, thin-space gap, lining tabular sans (.num).
 */
export const Money = ({ value, compact = false, className = "" }) => {
  const parts = splitMoneyParts(value, { compact });
  if (!parts.valid) {
    return (
      <span className={`num text-[var(--text-muted)] ${className}`}>
        {FALLBACK_DASH}
      </span>
    );
  }
  return (
    <span className={`num inline-flex items-baseline whitespace-nowrap ${className}`}>
      {parts.sign && <span>{parts.sign}</span>}
      <span
        className="text-[0.72em] font-normal opacity-70 select-none"
        style={{ marginRight: "0.14em" }}
      >
        {parts.symbol}
      </span>
      <span>{parts.amount}</span>
    </span>
  );
};

export const Num = ({ value, className = "" }) => {
  const formatted = formatInt(value);
  return (
    <span
      className={`num whitespace-nowrap ${
        formatted === FALLBACK_DASH ? "text-[var(--text-muted)]" : ""
      } ${className}`}
    >
      {formatted}
    </span>
  );
};

export const Units = ({ value, signed = false, className = "", suffixClassName = "" }) => {
  const parts = splitUnitsParts(value, { signed });
  if (!parts.valid) {
    return (
      <span className={`num text-[var(--text-muted)] ${className}`}>
        {FALLBACK_DASH}
      </span>
    );
  }
  return (
    <span className={`num inline-flex items-baseline gap-1 whitespace-nowrap ${className}`}>
      <span>{parts.numStr}</span>
      <span
        className={`text-[0.8em] font-normal text-[var(--text-secondary)] ${suffixClassName}`}
      >
        {parts.unitLabel}
      </span>
    </span>
  );
};

export const Percent = ({ value, signed = false, className = "" }) => {
  const formatted = formatPercent(value, { signed });
  return (
    <span
      className={`num whitespace-nowrap ${
        formatted === FALLBACK_DASH ? "text-[var(--text-muted)]" : ""
      } ${className}`}
    >
      {formatted}
    </span>
  );
};

export const Delta = ({ value, suffix = "%", decimals = 1, className = "" }) => {
  const formatted = formatDelta(value, { suffix, decimals });
  return (
    <span
      className={`num whitespace-nowrap ${
        formatted === FALLBACK_DASH ? "text-[var(--text-muted)]" : ""
      } ${className}`}
    >
      {formatted}
    </span>
  );
};

export const RangeText = ({ min, max, unit, className = "" }) => {
  const formatted = formatRange(min, max);
  if (formatted === FALLBACK_DASH) {
    return (
      <span className={`num text-[var(--text-muted)] ${className}`}>
        {FALLBACK_DASH}
      </span>
    );
  }
  const absMax = Math.abs(Math.round(Number(max)));
  const unitLabel =
    unit === "unit" || unit === "units"
      ? absMax === 1
        ? "unit"
        : "units"
      : unit;

  return (
    <span className={`num inline-flex items-baseline gap-1 whitespace-nowrap ${className}`}>
      <span>{formatted}</span>
      {unitLabel && (
        <span className="text-[0.8em] font-normal text-[var(--text-secondary)]">
          {unitLabel}
        </span>
      )}
    </span>
  );
};

export const DateText = ({
  value,
  mode = "date",
  relativeTooltip = true,
  className = "",
}) => {
  const formatted =
    mode === "datetime"
      ? formatDateTime(value)
      : mode === "short"
      ? formatDateShort(value)
      : mode === "month"
      ? formatMonth(value)
      : formatDate(value);

  const rel = relativeTooltip && value ? formatRelativeTime(value) : undefined;

  return (
    <span
      title={rel || undefined}
      className={`num whitespace-nowrap ${
        formatted === FALLBACK_DASH ? "text-[var(--text-muted)]" : ""
      } ${className}`}
    >
      {formatted}
    </span>
  );
};

export const StockRop = ({ stock, rop, className = "" }) => {
  const formatted = formatStockRop(stock, rop);
  if (formatted === FALLBACK_DASH) {
    return (
      <span className={`num text-[var(--text-muted)] ${className}`}>
        {FALLBACK_DASH}
      </span>
    );
  }
  return (
    <span className={`num whitespace-nowrap ${className}`}>
      <span className="font-semibold text-[var(--text-primary)]">{formatInt(stock)}</span>
      <span className="text-[var(--text-muted)]">
        {THIN_SPACE}/{THIN_SPACE}
      </span>
      <span className="text-[var(--text-secondary)]">{formatInt(rop)}</span>
    </span>
  );
};
