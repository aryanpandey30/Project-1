import React from "react";
import { ChartSkeleton } from "../ui/LoadingSkeleton";
import EmptyState from "../ui/EmptyState";
import { BarChart3 } from "lucide-react";

const ChartCard = ({
  title,
  subtitle,
  badge,
  actions,
  loading = false,
  isEmpty = false,
  emptyTitle = "No chart data available",
  emptyDescription = "Data will appear here once transactions or forecasts are recorded.",
  emptyIcon = BarChart3,
  height = "h-72",
  footer,
  className = "",
  children,
}) => {
  if (loading) {
    return <ChartSkeleton height={height} />;
  }

  return (
    <div
      className={`rounded-[14px] border border-white/[0.075] bg-[#131A2B] shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)] p-5 flex flex-col justify-between ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-[#F4F5FF] tracking-tight">
              {title}
            </h3>
            {badge}
          </div>
          {subtitle && (
            <p className="text-xs text-[#9BA6BD] mt-1 leading-relaxed">{subtitle}</p>
          )}
        </div>

        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>

      {isEmpty ? (
        <EmptyState
          compact
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <div className={`w-full ${height}`}>{children}</div>
      )}

      {footer && (
        <div className="mt-4 pt-3.5 border-t border-white/[0.06]">{footer}</div>
      )}
    </div>
  );
};

export default ChartCard;
