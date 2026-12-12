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
  className = "",
  ...props
}) => {
  const sizes = {
    sm: "px-3 py-1.5 text-xs rounded-[9px]",
    md: "px-4 py-2.5 text-sm rounded-[10px]",
    lg: "px-5 py-3 text-sm rounded-[11px]",
  };

  const variants = {
    primary:
      "bg-[#7957FF] hover:bg-[#9177FF] text-white shadow-[0_1px_2px_rgba(0,0,0,0.4),0_0_0_1px_rgba(121,87,255,0.4)]",
    cyan:
      "bg-[#42D6FF]/15 hover:bg-[#42D6FF]/25 text-[#42D6FF] border border-[#42D6FF]/35",
    emerald:
      "bg-[#26D99A]/15 hover:bg-[#26D99A]/25 text-[#26D99A] border border-[#26D99A]/35",
    danger:
      "bg-[#FF647C]/15 hover:bg-[#FF647C]/25 text-[#FF647C] border border-[#FF647C]/35",
  };

  return (
    <motion.button
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap ${sizes[size]} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin shrink-0" />
      ) : (
        Icon && <Icon size={15} className="shrink-0" />
      )}
      <span>{children}</span>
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
    sm: "px-3 py-1.5 text-xs rounded-[9px]",
    md: "px-4 py-2.5 text-sm rounded-[10px]",
    lg: "px-5 py-3 text-sm rounded-[11px]",
  };

  return (
    <motion.button
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium bg-[#131A2B] hover:bg-[#192238] text-[#F4F5FF] border border-white/[0.085] hover:border-white/[0.15] transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin shrink-0" />
      ) : (
        Icon && <Icon size={15} className="shrink-0 text-[#9BA6BD]" />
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
    md: "p-2 rounded-[9px]",
    lg: "p-2.5 rounded-[10px]",
  };

  const variants = {
    ghost: "text-[#9BA6BD] hover:text-[#F4F5FF] hover:bg-white/[0.06]",
    surface: "text-[#9BA6BD] hover:text-[#F4F5FF] bg-[#131A2B] hover:bg-[#192238] border border-white/[0.075]",
    danger: "text-[#9BA6BD] hover:text-[#FF647C] hover:bg-[#FF647C]/12",
    primary: "text-[#9BA6BD] hover:text-[#9177FF] hover:bg-[#7957FF]/15",
    emerald: "text-[#9BA6BD] hover:text-[#26D99A] hover:bg-[#26D99A]/12",
  };

  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.94 }}
      type="button"
      onClick={onClick}
      title={title}
      aria-label={ariaLabel || title}
      disabled={disabled}
      className={`inline-flex items-center justify-center transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};
