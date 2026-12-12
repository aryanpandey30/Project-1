import React from "react";
import {
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Layers,
  Clock,
  Check,
  Truck,
  XCircle,
  ShieldAlert,
  Activity,
} from "lucide-react";

const STATUS_MAP = {
  IN_STOCK: {
    label: "Healthy",
    dot: "bg-[#26D99A]",
    pill: "bg-[#26D99A]/10 text-[#26D99A] border-[#26D99A]/25",
    icon: CheckCircle2,
  },
  LOW_STOCK: {
    label: "Low Stock",
    dot: "bg-[#FFB84D]",
    pill: "bg-[#FFB84D]/10 text-[#FFB84D] border-[#FFB84D]/25",
    icon: AlertTriangle,
    pulse: true,
  },
  OUT_OF_STOCK: {
    label: "Critical",
    dot: "bg-[#FF647C]",
    pill: "bg-[#FF647C]/12 text-[#FF647C] border-[#FF647C]/30",
    icon: AlertOctagon,
  },
  CRITICAL: {
    label: "Critical",
    dot: "bg-[#FF647C]",
    pill: "bg-[#FF647C]/12 text-[#FF647C] border-[#FF647C]/30",
    icon: AlertOctagon,
  },
  OVERSTOCKED: {
    label: "Overstock",
    dot: "bg-[#7957FF]",
    pill: "bg-[#7957FF]/12 text-[#9177FF] border-[#7957FF]/30",
    icon: Layers,
  },
  PENDING: {
    label: "Pending Review",
    dot: "bg-[#FFB84D]",
    pill: "bg-[#FFB84D]/10 text-[#FFB84D] border-[#FFB84D]/25",
    icon: Clock,
  },
  APPROVED: {
    label: "Approved",
    dot: "bg-[#7957FF]",
    pill: "bg-[#7957FF]/12 text-[#9177FF] border-[#7957FF]/30",
    icon: Check,
  },
  ORDERED: {
    label: "Ordered",
    dot: "bg-[#26D99A]",
    pill: "bg-[#26D99A]/12 text-[#26D99A] border-[#26D99A]/25",
    icon: Truck,
  },
  REJECTED: {
    label: "Dismissed",
    dot: "bg-[#69758D]",
    pill: "bg-white/[0.04] text-[#9BA6BD] border-white/[0.08]",
    icon: XCircle,
  },
  HIGH: {
    label: "High Risk",
    dot: "bg-[#FFB84D]",
    pill: "bg-[#FFB84D]/12 text-[#FFB84D] border-[#FFB84D]/30",
    icon: ShieldAlert,
  },
  MEDIUM: {
    label: "Moderate",
    dot: "bg-[#38BDF8]",
    pill: "bg-sky-400/12 text-sky-400 border-sky-400/30",
    icon: Activity,
  },
  LOW: {
    label: "Low Risk",
    dot: "bg-[#9BA6BD]",
    pill: "bg-white/[0.05] text-[#9BA6BD] border-white/[0.1]",
    icon: Activity,
  },
};

const StatusBadge = ({ status, customLabel, showIcon = false, size = "md" }) => {
  const config = STATUS_MAP[status] || {
    label: status || "Unknown",
    dot: "bg-[#69758D]",
    pill: "bg-white/[0.05] text-[#9BA6BD] border-white/[0.08]",
    icon: Activity,
  };

  const Icon = config.icon;
  const padding = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border whitespace-nowrap ${padding} ${config.pill}`}
    >
      {showIcon ? (
        <Icon size={12} className="shrink-0" />
      ) : (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          {config.pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dot}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${config.dot}`} />
        </span>
      )}
      <span>{customLabel || config.label}</span>
    </span>
  );
};

export default StatusBadge;
