import React from "react";
import { Sparkles } from "lucide-react";

const TONES = {
  cyan: {
    border: "border-[#42D6FF]/25",
    bg: "bg-[#42D6FF]/[0.06]",
    icon: "bg-[#42D6FF]/15 text-[#42D6FF]",
    tag: "text-[#42D6FF]",
  },
  emerald: {
    border: "border-[#26D99A]/25",
    bg: "bg-[#26D99A]/[0.06]",
    icon: "bg-[#26D99A]/15 text-[#26D99A]",
    tag: "text-[#26D99A]",
  },
  amber: {
    border: "border-[#FFB84D]/25",
    bg: "bg-[#FFB84D]/[0.06]",
    icon: "bg-[#FFB84D]/15 text-[#FFB84D]",
    tag: "text-[#FFB84D]",
  },
  rose: {
    border: "border-[#FF647C]/25",
    bg: "bg-[#FF647C]/[0.06]",
    icon: "bg-[#FF647C]/15 text-[#FF647C]",
    tag: "text-[#FF647C]",
  },
  violet: {
    border: "border-[#7957FF]/30",
    bg: "bg-[#7957FF]/[0.07]",
    icon: "bg-[#7957FF]/15 text-[#9177FF]",
    tag: "text-[#9177FF]",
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
}) => {
  const style = TONES[tone] || TONES.cyan;

  return (
    <div
      className={`rounded-[14px] border ${style.border} ${style.bg} p-4 flex flex-col justify-between gap-3 transition-colors hover:bg-white/[0.04]`}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg shrink-0 ${style.icon}`}>
          <Icon size={16} />
        </div>
        <div className="min-w-0 flex-1">
          {category && (
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${style.tag}`}>
              {category}
            </span>
          )}
          <h4 className="text-sm font-semibold text-[#F4F5FF] mt-0.5 leading-snug">
            {title}
          </h4>
          {description && (
            <p className="text-xs text-[#9BA6BD] mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>

      {(metric || action) && (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
          {metric ? (
            <span className="text-xs font-mono font-semibold text-[#F4F5FF] tabular-nums">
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
