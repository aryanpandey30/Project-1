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
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2">
      <div className="flex items-start gap-3.5 min-w-0">
        {Icon && (
          <div
            className={`mt-0.5 p-2.5 rounded-xl border ${accentStyle.softBg} ${accentStyle.border} ${accentStyle.text} shrink-0`}
          >
            <Icon size={20} />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F5FF]">
              {title}
            </h1>
            {badge && (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${accentStyle.softBg} ${accentStyle.border} ${accentStyle.text}`}
              >
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-[#9BA6BD] mt-1 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
};

export default PageHeader;
