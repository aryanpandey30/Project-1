import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
          className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
        >
          {label} {required && <span className="text-[var(--status-critical)]">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-muted)]">
            <Icon size={15} strokeWidth={1.5} />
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
          } py-2.5 bg-[var(--bg-base)] border rounded-[10px] text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)] focus:outline-none focus:ring-2 transition-all ${
            error
              ? "border-[var(--status-critical)] focus:ring-rose-400/20"
              : "border-[var(--border-subtle)] focus:border-[var(--accent-ink)] focus:ring-[var(--accent-soft)]"
          } ${disabled ? "opacity-55 cursor-not-allowed" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={showPassword ? "hide" : "show"}
                initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8, rotate: 10 }}
                transition={{ duration: 0.14 }}
                className="flex items-center"
              >
                {showPassword ? (
                  <EyeOff size={15} strokeWidth={1.5} />
                ) : (
                  <Eye size={15} strokeWidth={1.5} />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        )}
      </div>
      {hint && !error && <p className="mt-1 text-[11px] text-[var(--text-muted)]">{hint}</p>}
      {error && <p className="mt-1 text-xs text-[var(--status-critical)]">{error}</p>}
    </div>
  );
};

export default InputField;
