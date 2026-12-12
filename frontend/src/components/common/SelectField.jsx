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
          className="block text-xs font-medium text-[#9BA6BD] mb-1.5 tracking-wide"
        >
          {label} {required && <span className="text-[#FF647C]">*</span>}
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
          className={`w-full appearance-none pl-3.5 pr-9 py-2.5 bg-[#0D1222] border rounded-[10px] text-sm text-[#F4F5FF] focus:outline-none focus:ring-2 transition-all cursor-pointer ${
            error
              ? "border-[#FF647C]/60 focus:border-[#FF647C] focus:ring-[#FF647C]/20"
              : "border-white/[0.09] focus:border-[#7957FF]/70 focus:ring-[#7957FF]/20"
          } ${disabled ? "opacity-55 cursor-not-allowed bg-[#080B16]" : ""}`}
        >
          <option value="" disabled className="bg-[#0D1222] text-[#69758D]">
            {placeholder}
          </option>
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
          size={15}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#69758D] pointer-events-none"
        />
      </div>
      {hint && !error && <p className="mt-1 text-[11px] text-[#69758D]">{hint}</p>}
      {error && <p className="mt-1 text-xs text-[#FF647C]">{error}</p>}
    </div>
  );
};

export default SelectField;
