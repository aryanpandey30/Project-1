import React from "react";

const ChartTooltip = ({
  active,
  payload,
  label,
  valueFormatter,
  labelFormatter,
  showDelta = false,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const visibleItems = payload.filter(
    (entry) =>
      entry.value !== null &&
      entry.value !== undefined &&
      !entry.payload?._hideInTooltip
  );

  if (visibleItems.length === 0) return null;
  const deltaPct = visibleItems[0]?.payload?._deltaPct;

  return (
    <div className="rounded-[10px] bg-[var(--bg-glass)] border border-[var(--border-strong)] px-3.5 py-2.5 shadow-[var(--shadow-overlay)] backdrop-blur-md min-w-[175px]">
      {label !== undefined && label !== null && (
        <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-[var(--border-subtle)]">
          <span className="text-[11px] font-mono font-medium text-[var(--text-secondary)]">
            {labelFormatter ? labelFormatter(label) : label}
          </span>
          {showDelta && deltaPct !== null && deltaPct !== undefined && (
            <span
              className={`text-[10px] font-mono font-semibold tabular-nums ${
                deltaPct >= 0
                  ? "text-[var(--status-healthy)]"
                  : "text-[var(--status-critical)]"
              }`}
            >
              {deltaPct >= 0 ? "+" : ""}
              {deltaPct.toFixed(1)}% vs prev
            </span>
          )}
        </div>
      )}
      <div className="space-y-1.5">
        {visibleItems.map((entry, idx) => {
          const formatted = valueFormatter
            ? valueFormatter(entry.value, entry.name, entry)
            : entry.value;
          const color = entry.color || entry.payload?.color || "#C6F432";

          return (
            <div
              key={`${entry.name}-${idx}`}
              className="flex items-center justify-between gap-4 text-xs"
            >
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate max-w-[140px]">{entry.name}</span>
              </span>
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ChartTooltip;
