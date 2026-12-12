import React from "react";
import { Calendar } from "lucide-react";

const DateRangePicker = ({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  preset,
  onPresetChange,
  presets = [
    { value: "ALL", label: "All Time" },
    { value: "30D", label: "Last 30D" },
    { value: "90D", label: "Last 90D" },
    { value: "6M", label: "6 Months" },
  ],
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {onPresetChange && (
        <div className="inline-flex items-center p-1 bg-[#0D1222] border border-white/[0.075] rounded-[10px]">
          {presets.map((p) => {
            const active = preset === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => onPresetChange(p.value)}
                className={`px-2.5 py-1 rounded-[7px] text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[#192238] text-[#F4F5FF] border border-white/[0.1] shadow-xs"
                    : "text-[#9BA6BD] hover:text-[#F4F5FF]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      )}

      {onStartChange && onEndChange && (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#131A2B] border border-white/[0.085] rounded-[10px] text-xs text-[#9BA6BD]">
          <Calendar size={13} className="text-[#69758D] shrink-0" />
          <input
            type="date"
            aria-label="Start date"
            value={startDate}
            onChange={(e) => onStartChange(e.target.value)}
            className="bg-transparent text-xs text-[#F4F5FF] font-mono focus:outline-none w-[112px]"
          />
          <span className="text-[#69758D]">—</span>
          <input
            type="date"
            aria-label="End date"
            value={endDate}
            onChange={(e) => onEndChange(e.target.value)}
            className="bg-transparent text-xs text-[#F4F5FF] font-mono focus:outline-none w-[112px]"
          />
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
