import React, { createContext, useContext, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);
const TOAST_DURATION = 4200;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success") => {
      const id = Date.now() + Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);

      setTimeout(() => {
        removeToast(id);
      }, TOAST_DURATION);
    },
    [removeToast]
  );

  const success = useCallback((msg) => showToast(msg, "success"), [showToast]);
  const error = useCallback((msg) => showToast(msg, "error"), [showToast]);
  const info = useCallback((msg) => showToast(msg, "info"), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, info }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed top-[76px] right-5 z-[80] flex flex-col gap-2.5 pointer-events-none max-w-sm w-full px-4 sm:px-0"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const barColor =
              t.type === "success"
                ? "bg-[var(--status-healthy)]"
                : t.type === "error"
                ? "bg-[var(--status-critical)]"
                : "bg-[var(--accent)]";

            return (
              <motion.div
                key={t.id}
                layout
                drag="x"
                dragConstraints={{ left: 0, right: 200 }}
                dragElastic={0.3}
                onDragEnd={(_, infoObj) => {
                  if (infoObj.offset.x > 70) removeToast(t.id);
                }}
                initial={{ opacity: 0, y: -12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-auto relative overflow-hidden surface-overlay backdrop-blur-md rounded-[14px] p-3.5 cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-start gap-3">
                  <div className="shrink-0 mt-0.5">
                    {t.type === "success" && (
                      <CheckCircle2 size={16} strokeWidth={1.75} className="text-[var(--status-healthy)]" />
                    )}
                    {t.type === "error" && (
                      <AlertCircle size={16} strokeWidth={1.75} className="text-[var(--status-critical)]" />
                    )}
                    {t.type === "info" && (
                      <Info size={16} strokeWidth={1.75} className="text-[var(--accent-ink)]" />
                    )}
                  </div>
                  <div className="flex-1 text-xs sm:text-sm font-medium leading-snug text-[var(--text-primary)]">
                    {t.message}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeToast(t.id)}
                    aria-label="Dismiss notification"
                    className="shrink-0 p-1 rounded-[6px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    <X size={13} strokeWidth={1.5} />
                  </button>
                </div>

                {/* Progress bar */}
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: TOAST_DURATION / 1000, ease: "linear" }}
                  style={{ transformOrigin: "left" }}
                  className={`absolute bottom-0 left-0 right-0 h-[2px] opacity-80 ${barColor}`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};
