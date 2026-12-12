import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const Drawer = ({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  width = "max-w-lg",
  children,
  footer,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#04060E]/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${width} h-full bg-[#0D1222] border-l border-white/[0.085] shadow-[0_24px_64px_rgba(0,0,0,0.85)] flex flex-col`}
          >
            <div className="px-6 py-5 border-b border-white/[0.075] flex items-start justify-between gap-3 bg-[#131A2B]/60">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-semibold text-[#F4F5FF] truncate">{title}</h3>
                  {badge}
                </div>
                {subtitle && (
                  <p className="text-xs text-[#9BA6BD] mt-1 font-mono truncate">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-1.5 rounded-lg text-[#9BA6BD] hover:text-[#F4F5FF] hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">{children}</div>

            {footer && (
              <div className="px-6 py-4 border-t border-white/[0.075] bg-[#131A2B]/60 flex items-center justify-end gap-2.5">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Drawer;
