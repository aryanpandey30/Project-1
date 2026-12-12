import React from "react";
import { ChevronDown } from "lucide-react";

const FilterDropdown = ({
  label,
  value,
  onChange,
  options = [],
  icon: Icon,
  className = "",
}) => {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      {Icon && (
        <Icon
          size={14}
          className="absolute left-3 text-[#69758D] pointer-events-none"
        />
      )}
      <select
        aria-label={label || "Filter"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none bg-[#131A2B] hover:bg-[#192238] border border-white/[0.085] rounded-[10px] ${
          Icon ? "pl-8" : "pl-3.5"
        } pr-8 py-2 text-xs sm:text-sm font-medium text-[#F4F5FF] focus:outline-none focus:border-[#7957FF]/60 focus:ring-2 focus:ring-[#7957FF]/20 transition-all cursor-pointer`}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-[#0D1222] text-[#F4F5FF]"
          >
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="absolute right-2.5 text-[#69758D] pointer-events-none"
      />
    </div>
  );
};

export default FilterDropdown;
