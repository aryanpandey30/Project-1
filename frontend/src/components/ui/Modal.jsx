import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  accentColor = "text-[var(--accent-ink)] bg-[var(--accent-soft)] border-[var(--accent-border)]",
  maxWidth = "max-w-lg",
  stickyTop = null,
  bodyClassName = "p-6 overflow-y-auto flex-1 bg-[var(--bg-raised)]/40",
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
            className="fixed inset-0 bg-black/65 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${maxWidth} max-h-[88vh] flex flex-col surface-overlay rounded-[20px] overflow-hidden`}
          >
            <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 bg-[var(--bg-raised)] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                {Icon && (
                  <div className={`p-2 rounded-[10px] border shrink-0 ${accentColor}`}>
                    <Icon size={17} strokeWidth={1.5} />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-[8px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-overlay)] transition-colors cursor-pointer"
              >
                <X size={17} strokeWidth={1.5} />
              </button>
            </div>

            {stickyTop && (
              <div className="px-6 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)] shrink-0">
                {stickyTop}
              </div>
            )}

            <div className={bodyClassName}>{children}</div>

            {footer && (
              <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-raised)] flex items-center justify-end gap-2.5 shrink-0">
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
