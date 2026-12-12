import React from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export const PrimaryButton = ({
  children,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  icon: Icon,
  size = "md",
  variant = "primary",
  shimmer = false,
  className = "",
  ...props
}) => {
  const sizes = {
    sm: "px-3.5 py-1.5 text-xs rounded-[10px]",
    md: "px-4 py-2.5 text-sm rounded-[10px]",
    lg: "px-5 py-3 text-sm rounded-[14px]",
  };

  const variants = {
    primary:
      "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#07090F] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_10px_-2px_rgba(198,244,50,0.35)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_6px_22px_-3px_rgba(198,244,50,0.45)]",
    cyan:
      "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#07090F] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_10px_-2px_rgba(198,244,50,0.35)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_6px_22px_-3px_rgba(198,244,50,0.45)]",
    emerald:
      "bg-emerald-400/15 hover:bg-emerald-400/24 text-[var(--status-healthy)] border border-emerald-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
    danger:
      "bg-rose-400/15 hover:bg-rose-400/24 text-[var(--status-critical)] border border-rose-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  };

  return (
    <motion.button
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent-ink)] focus-visible:outline-offset-2 ${sizes[size]} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {shimmer && !disabled && !loading && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent animate-[shimmer-sweep_3.2s_infinite]"
        />
      )}
      {loading ? (
        <Loader2 size={15} strokeWidth={1.75} className="animate-spin shrink-0" />
      ) : (
        Icon && <Icon size={15} strokeWidth={1.75} className="shrink-0" />
      )}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
};

export const SecondaryButton = ({
  children,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  icon: Icon,
  size = "md",
  className = "",
  ...props
}) => {
  const sizes = {
    sm: "px-3 py-1.5 text-xs rounded-[10px]",
    md: "px-4 py-2.5 text-sm rounded-[10px]",
    lg: "px-5 py-3 text-sm rounded-[14px]",
  };

  return (
    <motion.button
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium bg-transparent hover:bg-[var(--bg-overlay)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] shadow-[var(--inner-highlight)] transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent-ink)] focus-visible:outline-offset-2 ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 size={15} strokeWidth={1.5} className="animate-spin shrink-0" />
      ) : (
        Icon && (
          <Icon
            size={15}
            strokeWidth={1.5}
            className="shrink-0 text-[var(--text-secondary)]"
          />
        )
      )}
      <span>{children}</span>
    </motion.button>
  );
};

export const IconButton = ({
  children,
  onClick,
  title,
  ariaLabel,
  variant = "ghost",
  size = "md",
  disabled = false,
  className = "",
  ...props
}) => {
  const sizes = {
    sm: "p-1.5 rounded-[8px]",
    md: "p-2 rounded-[10px]",
    lg: "p-2.5 rounded-[10px]",
  };

  const variants = {
    ghost:
      "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-overlay)]",
    surface:
      "text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-raised)] hover:bg-[var(--bg-overlay)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)]",
    danger:
      "text-[var(--text-secondary)] hover:text-[var(--status-critical)] hover:bg-rose-400/12",
    primary:
      "text-[var(--text-secondary)] hover:text-[var(--accent-ink)] hover:bg-[var(--accent-soft)]",
    emerald:
      "text-[var(--text-secondary)] hover:text-[var(--status-healthy)] hover:bg-emerald-400/12",
  };

  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.94 }}
      transition={{ duration: 0.15 }}
      type="button"
      onClick={onClick}
      title={title}
      aria-label={ariaLabel || title}
      disabled={disabled}
      className={`inline-flex items-center justify-center transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--accent-ink)] focus-visible:outline-offset-2 ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};
