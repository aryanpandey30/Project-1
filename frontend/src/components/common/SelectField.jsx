import React from "react";
import { ChevronDown } from "lucide-react";

const SelectField = ({
  label,
  name,
  id,
  value,
  onChange,
  options = [],
  required = false,
  error,
  disabled = false,
  placeholder = "Select an option",
  hint,
  className = "",
}) => {
  const selectId = id || name || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
        >
          {label} {required && <span className="text-[var(--status-critical)]">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className={`w-full appearance-none pl-3.5 pr-9 py-2.5 bg-[var(--bg-base)] border rounded-[10px] text-sm text-[var(--text-primary)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)] focus:outline-none focus:ring-2 transition-all cursor-pointer ${
            error
              ? "border-[var(--status-critical)] focus:ring-rose-400/20"
              : "border-[var(--border-subtle)] focus:border-[var(--accent-ink)] focus:ring-[var(--accent-soft)]"
          } ${disabled ? "opacity-55 cursor-not-allowed" : ""}`}
        >
          <option value="" disabled className="bg-[var(--bg-raised)] text-[var(--text-muted)]">
            {placeholder}
          </option>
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
          size={15}
          strokeWidth={1.5}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
        />
      </div>
      {hint && !error && <p className="mt-1 text-[11px] text-[var(--text-muted)]">{hint}</p>}
      {error && <p className="mt-1 text-xs text-[var(--status-critical)]">{error}</p>}
    </div>
  );
};

export default SelectField;
