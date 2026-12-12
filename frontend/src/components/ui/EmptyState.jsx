import React from "react";

const EmptyState = ({
  icon: Icon,
  title = "No records found",
  description = "Try adjusting your filters or adding new records.",
  action,
  compact = false,
  accent = "violet",
}) => {
  const accentColors = {
    violet: "bg-[#7957FF]/12 text-[#9177FF] border-[#7957FF]/25",
    cyan: "bg-[#42D6FF]/12 text-[#42D6FF] border-[#42D6FF]/25",
    emerald: "bg-[#26D99A]/12 text-[#26D99A] border-[#26D99A]/25",
    amber: "bg-[#FFB84D]/12 text-[#FFB84D] border-[#FFB84D]/25",
    blue: "bg-blue-500/12 text-blue-400 border-blue-500/25",
    sky: "bg-sky-400/12 text-sky-400 border-sky-400/25",
  };

  return (
    <div
      className={`flex flex-col items-center justify-center text-center rounded-[14px] border border-dashed border-white/[0.1] bg-[#0D1222]/60 ${
        compact ? "py-8 px-5" : "py-14 px-6"
      }`}
    >
      {Icon && (
        <div
          className={`p-3.5 rounded-2xl border mb-3.5 ${
            accentColors[accent] || accentColors.violet
          }`}
        >
          <Icon size={24} />
        </div>
      )}
      <h4 className="text-sm font-semibold text-[#F4F5FF]">{title}</h4>
      {description && (
        <p className="text-xs text-[#9BA6BD] mt-1.5 max-w-md leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default EmptyState;
