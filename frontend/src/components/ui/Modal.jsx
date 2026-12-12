import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  accentColor = "text-[#9177FF] bg-[#7957FF]/12 border-[#7957FF]/25",
  maxWidth = "max-w-lg",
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
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#04060E]/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${maxWidth} max-h-[90vh] flex flex-col bg-[#131A2B] border border-white/[0.1] rounded-[18px] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.8)] overflow-hidden`}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/[0.075] flex items-center justify-between gap-3 bg-[#0D1222]/70">
              <div className="flex items-center gap-3 min-w-0">
                {Icon && (
                  <div className={`p-2 rounded-xl border shrink-0 ${accentColor}`}>
                    <Icon size={18} />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[#F4F5FF] truncate">{title}</h3>
                  {subtitle && (
                    <p className="text-xs text-[#9BA6BD] mt-0.5 truncate">{subtitle}</p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#9BA6BD] hover:text-[#F4F5FF] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1">{children}</div>

            {/* Footer */}
            {footer && (
              <div className="px-6 py-4 border-t border-white/[0.075] bg-[#0D1222]/60 flex items-center justify-end gap-2.5">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
