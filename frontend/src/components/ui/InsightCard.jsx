import React from "react";
import { Sparkles } from "lucide-react";

const TONES = {
  cyan: {
    border: "border-[var(--accent-border)]",
    bg: "bg-[var(--accent-soft)]",
    iconColor: "text-[var(--accent-ink)]",
    tag: "text-[var(--accent-ink)]",
  },
  emerald: {
    border: "border-emerald-400/25",
    bg: "bg-emerald-400/[0.06]",
    iconColor: "text-[var(--status-healthy)]",
    tag: "text-[var(--status-healthy)]",
  },
  amber: {
    border: "border-amber-400/25",
    bg: "bg-amber-400/[0.06]",
    iconColor: "text-[var(--status-low)]",
    tag: "text-[var(--status-low)]",
  },
  rose: {
    border: "border-rose-400/30",
    bg: "bg-rose-400/[0.07]",
    iconColor: "text-[var(--status-critical)]",
    tag: "text-[var(--status-critical)]",
  },
  violet: {
    border: "border-[var(--secondary-border)]",
    bg: "bg-[var(--secondary-soft)]",
    iconColor: "text-[var(--secondary)]",
    tag: "text-[var(--secondary)]",
  },
};

const InsightCard = ({
  title,
  category,
  description,
  metric,
  tone = "cyan",
  icon: Icon = Sparkles,
  action,
  extra,
  className = "",
}) => {
  const style = TONES[tone] || TONES.cyan;

  return (
    <div
      className={`relative overflow-hidden rounded-[14px] border ${style.border} ${style.bg} p-4 flex flex-col justify-between gap-3 transition-colors duration-150 ${className}`}
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Icon size={14} strokeWidth={1.5} className={`shrink-0 ${style.iconColor}`} />
          {category && (
            <span className={`text-[11px] font-semibold uppercase tracking-[0.08em] ${style.tag}`}>
              {category}
            </span>
          )}
        </div>
        <h4 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
          {title}
        </h4>
        {description && (
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {extra}

      {(metric || action) && (
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-subtle)]">
          {metric ? (
            <span className="text-xs font-mono font-semibold text-[var(--text-primary)] tabular-nums">
              {metric}
            </span>
          ) : (
            <span />
          )}
          {action}
        </div>
      )}
    </div>
  );
};

export default InsightCard;
