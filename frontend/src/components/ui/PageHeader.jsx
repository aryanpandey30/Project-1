import React from "react";
import { PAGE_ACCENTS } from "../../design/tokens";

const PageHeader = ({
  title,
  subtitle,
  accent = "dashboard",
  icon: Icon,
  badge,
  actions,
}) => {
  const accentStyle = PAGE_ACCENTS[accent] || PAGE_ACCENTS.dashboard;

  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2">
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1">
          {Icon && (
            <Icon
              size={14}
              strokeWidth={1.5}
              className="shrink-0"
              style={{ color: accentStyle.hex }}
            />
          )}
          <span className="micro-label">DemandOpt Observatory</span>
          {badge && (
            <span className="text-[11px] font-mono text-[var(--text-secondary)] px-2 py-0.5 rounded-[6px] bg-[var(--bg-raised)] border border-[var(--border-subtle)]">
              {badge}
            </span>
          )}
        </div>
        <h1 className="font-display text-3xl sm:text-[36px] leading-[1.08] tracking-[-0.02em] text-[var(--text-primary)]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
};

export default PageHeader;
