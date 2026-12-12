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
          strokeWidth={1.5}
          className="absolute left-3 text-[var(--text-muted)] pointer-events-none"
        />
      )}
      <select
        aria-label={label || "Filter"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none bg-[var(--bg-base)] hover:bg-[var(--bg-overlay)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-[10px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.18)] ${
          Icon ? "pl-8" : "pl-3.5"
        } pr-8 py-2 text-xs sm:text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-ink)] focus:ring-2 focus:ring-[var(--accent-soft)] transition-all cursor-pointer`}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-[var(--bg-raised)] text-[var(--text-primary)]"
          >
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={1.5}
        className="absolute right-2.5 text-[var(--text-muted)] pointer-events-none"
      />
    </div>
  );
};

export default FilterDropdown;
