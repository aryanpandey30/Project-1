import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const InputField = ({
  label,
  type = "text",
  name,
  id,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  disabled = false,
  step,
  min,
  max,
  icon: Icon,
  hint,
  className = "",
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;
  const inputId = id || name || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[#9BA6BD] mb-1.5 tracking-wide"
        >
          {label} {required && <span className="text-[#FF647C]">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#69758D]">
            <Icon size={15} />
          </div>
        )}
        <input
          id={inputId}
          type={resolvedType}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          step={step}
          min={min}
          max={max}
          className={`w-full ${Icon ? "pl-10" : "px-3.5"} ${
            isPassword ? "pr-10" : "pr-3.5"
          } py-2.5 bg-[#0D1222] border rounded-[10px] text-sm text-[#F4F5FF] placeholder-[#69758D] focus:outline-none focus:ring-2 transition-all ${
            error
              ? "border-[#FF647C]/60 focus:border-[#FF647C] focus:ring-[#FF647C]/20"
              : "border-white/[0.09] focus:border-[#7957FF]/70 focus:ring-[#7957FF]/20"
          } ${disabled ? "opacity-55 cursor-not-allowed bg-[#080B16]" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#69758D] hover:text-[#F4F5FF] transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {hint && !error && <p className="mt-1 text-[11px] text-[#69758D]">{hint}</p>}
      {error && <p className="mt-1 text-xs text-[#FF647C]">{error}</p>}
    </div>
  );
};

export default InputField;
