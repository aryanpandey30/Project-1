import React, { createContext, useContext, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success") => {
      const id = Date.now() + Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);

      setTimeout(() => {
        removeToast(id);
      }, 4200);
    },
    [removeToast]
  );

  const success = useCallback((msg) => showToast(msg, "success"), [showToast]);
  const error = useCallback((msg) => showToast(msg, "error"), [showToast]);
  const info = useCallback((msg) => showToast(msg, "info"), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, info }}>
      {children}
      {/* Toast Notification Container */}
      <div
        aria-live="polite"
        className="fixed top-5 right-5 z-[70] flex flex-col gap-2.5 pointer-events-none max-w-sm w-full px-4 sm:px-0"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const tone =
              t.type === "success"
                ? "border-[#26D99A]/35 bg-[#131A2B]/95 text-[#F4F5FF]"
                : t.type === "error"
                ? "border-[#FF647C]/35 bg-[#131A2B]/95 text-[#F4F5FF]"
                : "border-[#42D6FF]/35 bg-[#131A2B]/95 text-[#F4F5FF]";

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-[14px] border shadow-[0_16px_40px_-8px_rgba(0,0,0,0.75)] backdrop-blur-md ${tone}`}
              >
                <div className="shrink-0 mt-0.5">
                  {t.type === "success" && (
                    <CheckCircle2 size={17} className="text-[#26D99A]" />
                  )}
                  {t.type === "error" && (
                    <AlertCircle size={17} className="text-[#FF647C]" />
                  )}
                  {t.type === "info" && (
                    <Info size={17} className="text-[#42D6FF]" />
                  )}
                </div>
                <div className="flex-1 text-xs sm:text-sm font-medium leading-snug text-[#F4F5FF]">
                  {t.message}
                </div>
                <button
                  type="button"
                  onClick={() => removeToast(t.id)}
                  aria-label="Dismiss notification"
                  className="shrink-0 p-1 rounded-md text-[#9BA6BD] hover:text-[#F4F5FF] hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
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
