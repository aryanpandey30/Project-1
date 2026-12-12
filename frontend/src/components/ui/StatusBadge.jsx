import React from "react";

const STATUS_MAP = {
  IN_STOCK: {
    label: "Healthy",
    dot: "bg-[var(--status-healthy)]",
    text: "text-[var(--status-healthy)]",
  },
  LOW_STOCK: {
    label: "Low Stock",
    dot: "bg-[var(--status-low)]",
    text: "text-[var(--status-low)]",
  },
  OUT_OF_STOCK: {
    label: "Critical",
    dot: "bg-[var(--status-critical)]",
    text: "text-[var(--status-critical)]",
    pulse: true,
  },
  CRITICAL: {
    label: "Critical",
    dot: "bg-[var(--status-critical)]",
    text: "text-[var(--status-critical)]",
    pulse: true,
  },
  OVERSTOCKED: {
    label: "Overstock",
    dot: "bg-[var(--status-overstock)]",
    text: "text-[var(--status-overstock)]",
  },
  PENDING: {
    label: "Pending",
    dot: "bg-[var(--status-low)]",
    text: "text-[var(--status-low)]",
  },
  APPROVED: {
    label: "Approved",
    dot: "bg-[var(--secondary)]",
    text: "text-[var(--secondary)]",
  },
  ORDERED: {
    label: "Ordered",
    dot: "bg-[var(--status-healthy)]",
    text: "text-[var(--status-healthy)]",
  },
  REJECTED: {
    label: "Dismissed",
    dot: "bg-[var(--text-muted)]",
    text: "text-[var(--text-muted)]",
  },
  HIGH: {
    label: "High",
    dot: "bg-[var(--status-low)]",
    text: "text-[var(--status-low)]",
  },
  MEDIUM: {
    label: "Moderate",
    dot: "bg-[var(--status-overstock)]",
    text: "text-[var(--status-overstock)]",
  },
  LOW: {
    label: "Low",
    dot: "bg-[var(--text-muted)]",
    text: "text-[var(--text-secondary)]",
  },
};

const StatusBadge = ({ status, customLabel, size = "md" }) => {
  const config = STATUS_MAP[status] || {
    label: status || "Unknown",
    dot: "bg-[var(--text-muted)]",
    text: "text-[var(--text-secondary)]",
  };

  const textSize = size === "sm" ? "text-xs" : "text-[13px]";

  return (
    <span
      className={`inline-flex items-center gap-2 font-medium whitespace-nowrap ${textSize} ${config.text}`}
    >
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        {config.pulse && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dot}`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${config.dot}`} />
      </span>
      <span className="text-[var(--text-primary)]">{customLabel || config.label}</span>
    </span>
  );
};

export default StatusBadge;
