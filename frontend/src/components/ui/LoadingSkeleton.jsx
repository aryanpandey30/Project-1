import React from "react";

export const SkeletonBlock = ({ className = "" }) => (
  <div
    className={`skeleton-shimmer rounded-[10px] ${className}`}
    aria-hidden="true"
  />
);

export const MetricGridSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="rounded-[14px] surface-raised p-5 space-y-3">
        <div className="flex items-center gap-2">
          <SkeletonBlock className="h-3.5 w-3.5 rounded-full" />
          <SkeletonBlock className="h-3 w-24" />
        </div>
        <SkeletonBlock className="h-8 w-32" />
        <SkeletonBlock className="h-3 w-40" />
      </div>
    ))}
  </div>
);

export const ChartSkeleton = ({ height = "h-72" }) => (
  <div className="rounded-[14px] surface-raised p-5 space-y-4">
    <div className="flex items-center justify-between">
      <div className="space-y-1.5">
        <SkeletonBlock className="h-4 w-48" />
        <SkeletonBlock className="h-3 w-64" />
      </div>
      <SkeletonBlock className="h-7 w-24 rounded-full" />
    </div>
    <SkeletonBlock className={`w-full ${height} rounded-[10px]`} />
  </div>
);

export const TableSkeleton = ({ rows = 6, cols = 6 }) => (
  <div className="rounded-[14px] surface-raised overflow-hidden">
    <div className="px-4 py-3.5 bg-[var(--bg-base)] border-b border-[var(--border-subtle)] flex gap-4">
      {Array.from({ length: cols }).map((_, i) => (
        <SkeletonBlock key={i} className="h-3 flex-1" />
      ))}
    </div>
    <div className="divide-y divide-[var(--border-subtle)]">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="px-4 py-3.5 flex items-center gap-4">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <SkeletonBlock
              key={cIdx}
              className={`h-4 flex-1 ${cIdx === 0 ? "max-w-[90px]" : ""}`}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
);
