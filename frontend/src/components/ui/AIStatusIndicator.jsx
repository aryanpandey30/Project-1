import React from "react";
import { Sparkles } from "lucide-react";

const AIStatusIndicator = ({ label = "AI Engine Active", pulse = true, tone = "cyan" }) => {
  const tones = {
    cyan: "bg-[#42D6FF]/10 border-[#42D6FF]/25 text-[#42D6FF]",
    violet: "bg-[#7957FF]/12 border-[#7957FF]/30 text-[#9177FF]",
    emerald: "bg-[#26D99A]/10 border-[#26D99A]/25 text-[#26D99A]",
  };

  const dotColors = {
    cyan: "bg-[#42D6FF]",
    violet: "bg-[#7957FF]",
    emerald: "bg-[#26D99A]",
  };

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium tracking-tight ${tones[tone] || tones.cyan}`}
    >
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${dotColors[tone] || dotColors.cyan}`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColors[tone] || dotColors.cyan}`} />
      </span>
      <Sparkles size={12} className="opacity-85" />
      <span>{label}</span>
    </div>
  );
};

export default AIStatusIndicator;
