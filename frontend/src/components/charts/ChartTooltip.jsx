import React from "react";

const ChartTooltip = ({
  active,
  payload,
  label,
  valueFormatter,
  labelFormatter,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const visibleItems = payload.filter(
    (entry) => entry.value !== null && entry.value !== undefined && !entry.payload?._hideInTooltip
  );

  if (visibleItems.length === 0) return null;

  return (
    <div className="rounded-[11px] bg-[#192238]/95 border border-white/[0.12] px-3.5 py-2.5 shadow-[0_14px_34px_-6px_rgba(0,0,0,0.85)] backdrop-blur-md min-w-[160px]">
      {label !== undefined && label !== null && (
        <p className="text-[11px] font-mono font-medium text-[#9BA6BD] pb-1.5 mb-1.5 border-b border-white/[0.08]">
          {labelFormatter ? labelFormatter(label) : label}
        </p>
      )}
      <div className="space-y-1.5">
        {visibleItems.map((entry, idx) => {
          const formatted = valueFormatter
            ? valueFormatter(entry.value, entry.name, entry)
            : entry.value;
          const color = entry.color || entry.payload?.color || "#7957FF";

          return (
            <div
              key={`${entry.name}-${idx}`}
              className="flex items-center justify-between gap-4 text-xs"
            >
              <span className="flex items-center gap-2 text-[#9BA6BD]">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate max-w-[140px]">{entry.name}</span>
              </span>
              <span className="font-mono font-semibold text-[#F4F5FF] tabular-nums">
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
