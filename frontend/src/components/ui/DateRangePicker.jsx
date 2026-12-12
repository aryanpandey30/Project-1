import React from "react";
import { Calendar } from "lucide-react";
import { motion } from "framer-motion";

const DateRangePicker = ({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  preset,
  onPresetChange,
  presets = [
    { value: "ALL", label: "All Time" },
    { value: "30D", label: "30D" },
    { value: "90D", label: "90D" },
    { value: "6M", label: "6M" },
  ],
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {onPresetChange && (
        <div className="inline-flex items-center p-1 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[10px]">
          {presets.map((p) => {
            const active = preset === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => onPresetChange(p.value)}
                className={`relative px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="datePresetHighlight"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-[6px] bg-[var(--bg-overlay)] border border-[var(--border-strong)]"
                  />
                )}
                <span className="relative z-10">{p.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {onStartChange && onEndChange && (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[10px] text-xs text-[var(--text-secondary)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.18)]">
          <Calendar size={13} strokeWidth={1.5} className="text-[var(--text-muted)] shrink-0" />
          <input
            type="date"
            aria-label="Start date"
            value={startDate}
            onChange={(e) => onStartChange(e.target.value)}
            className="bg-transparent text-xs text-[var(--text-primary)] font-mono focus:outline-none w-[112px]"
          />
          <span className="text-[var(--text-muted)]">—</span>
          <input
            type="date"
            aria-label="End date"
            value={endDate}
            onChange={(e) => onEndChange(e.target.value)}
            className="bg-transparent text-xs text-[var(--text-primary)] font-mono focus:outline-none w-[112px]"
          />
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
