import React from "react";
import { Radio } from "lucide-react";

const AIStatusIndicator = ({ label = "AI Engine Active", pulse = true }) => {
  return (
    <div className="relative overflow-hidden inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-raised)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)]">
      {/* Faint scanning shimmer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[var(--accent)]/12 to-transparent animate-[shimmer-sweep_4s_infinite]"
      />
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        {pulse && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent-ink)] opacity-60" />
        )}
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent-ink)]" />
      </span>
      <Radio size={12} strokeWidth={1.5} className="text-[var(--accent-ink)] relative z-10" />
      <span className="relative z-10 tracking-tight">{label}</span>
    </div>
  );
};

export default AIStatusIndicator;
