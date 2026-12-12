import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area } from "recharts";

export const MetricTrend = ({ value, suffix = "%", label }) => {
  if (value === undefined || value === null || Number.isNaN(Number(value))) return null;
  const num = Number(value);
  const isPositive = num > 0;
  const isNegative = num < 0;

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums px-2 py-0.5 rounded-full border ${
        isPositive
          ? "text-[#26D99A] bg-[#26D99A]/10 border-[#26D99A]/25"
          : isNegative
          ? "text-[#FF647C] bg-[#FF647C]/10 border-[#FF647C]/25"
          : "text-[#9BA6BD] bg-white/[0.05] border-white/[0.08]"
      }`}
    >
      {isPositive ? (
        <TrendingUp size={12} />
      ) : isNegative ? (
        <TrendingDown size={12} />
      ) : (
        <Minus size={12} />
      )}
      <span>
        {isPositive ? "+" : ""}
        {num.toFixed(1)}
        {suffix}
      </span>
      {label && <span className="text-[#69758D] font-normal ml-0.5">{label}</span>}
    </span>
  );
};

/**
 * Smooth numeric count-up for integer or formatted KPI values when numericValue is provided.
 */
const AnimatedValue = ({ displayValue, numericValue, formatter }) => {
  const [current, setCurrent] = useState(numericValue ?? 0);

  useEffect(() => {
    if (numericValue === undefined || numericValue === null || Number.isNaN(Number(numericValue))) {
      return;
    }
    const target = Number(numericValue);
    const duration = 380;
    const start = performance.now();
    const initial = 0;

    let rafId;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(initial + (target - initial) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [numericValue]);

  if (numericValue !== undefined && formatter) {
    return <>{formatter(current)}</>;
  }
  return <>{displayValue}</>;
};

const ACCENT_STYLES = {
  violet: {
    iconBox: "bg-[#7957FF]/12 text-[#9177FF] border-[#7957FF]/25",
    stroke: "#7957FF",
    fill: "#7957FF",
    topBar: "from-[#7957FF]/70 via-[#7957FF]/20 to-transparent",
  },
  cyan: {
    iconBox: "bg-[#42D6FF]/12 text-[#42D6FF] border-[#42D6FF]/25",
    stroke: "#42D6FF",
    fill: "#42D6FF",
    topBar: "from-[#42D6FF]/70 via-[#42D6FF]/20 to-transparent",
  },
  emerald: {
    iconBox: "bg-[#26D99A]/12 text-[#26D99A] border-[#26D99A]/25",
    stroke: "#26D99A",
    fill: "#26D99A",
    topBar: "from-[#26D99A]/70 via-[#26D99A]/20 to-transparent",
  },
  amber: {
    iconBox: "bg-[#FFB84D]/12 text-[#FFB84D] border-[#FFB84D]/25",
    stroke: "#FFB84D",
    fill: "#FFB84D",
    topBar: "from-[#FFB84D]/70 via-[#FFB84D]/20 to-transparent",
  },
  rose: {
    iconBox: "bg-[#FF647C]/12 text-[#FF647C] border-[#FF647C]/25",
    stroke: "#FF647C",
    fill: "#FF647C",
    topBar: "from-[#FF647C]/70 via-[#FF647C]/20 to-transparent",
  },
  blue: {
    iconBox: "bg-blue-500/12 text-blue-400 border-blue-500/25",
    stroke: "#60A5FA",
    fill: "#60A5FA",
    topBar: "from-blue-400/70 via-blue-400/20 to-transparent",
  },
  sky: {
    iconBox: "bg-sky-400/12 text-sky-400 border-sky-400/25",
    stroke: "#38BDF8",
    fill: "#38BDF8",
    topBar: "from-sky-400/70 via-sky-400/20 to-transparent",
  },
};

const MetricCard = ({
  title,
  value,
  numericValue,
  formatter,
  subtitle,
  icon: Icon,
  accent = "violet",
  trend,
  trendLabel,
  sparklineData,
  priority = "secondary",
  onClick,
}) => {
  const theme = ACCENT_STYLES[accent] || ACCENT_STYLES.violet;
  const isPrimary = priority === "primary";

  const chartData = Array.isArray(sparklineData)
    ? sparklineData.map((v, i) => (typeof v === "object" ? v : { i, v: Number(v || 0) }))
    : null;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      onClick={onClick}
      className={`relative overflow-hidden rounded-[14px] border border-white/[0.075] transition-colors duration-200 ${
        isPrimary
          ? "bg-gradient-to-b from-[#192238] to-[#131A2B] shadow-[0_8px_28px_-8px_rgba(0,0,0,0.65)]"
          : "bg-[#131A2B] hover:border-white/[0.13] shadow-[0_4px_18px_-6px_rgba(0,0,0,0.45)]"
      } p-5 ${onClick ? "cursor-pointer" : ""}`}
    >
      {/* Subtle top hairline accent for primary cards */}
      {isPrimary && (
        <div className={`absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r ${theme.topBar}`} />
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[#9BA6BD] truncate">
              {title}
            </p>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5 flex-wrap">
            <h3
              className={`font-semibold text-[#F4F5FF] tabular-nums tracking-tight ${
                isPrimary ? "text-2xl sm:text-[28px]" : "text-xl sm:text-2xl"
              }`}
            >
              <AnimatedValue
                displayValue={value}
                numericValue={numericValue}
                formatter={formatter}
              />
            </h3>
            {trend !== undefined && <MetricTrend value={trend} label={trendLabel} />}
          </div>
        </div>

        {Icon && (
          <div className={`p-2.5 rounded-xl border shrink-0 ${theme.iconBox}`}>
            <Icon size={18} />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        {subtitle ? (
          <p className="text-xs text-[#69758D] leading-snug truncate">{subtitle}</p>
        ) : (
          <span />
        )}

        {chartData && chartData.length > 1 && (
          <div className="w-20 h-8 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={`spark-${accent}-${title}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme.fill} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={theme.fill} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey={chartData[0]?.v !== undefined ? "v" : "revenue"}
                  stroke={theme.stroke}
                  strokeWidth={1.75}
                  fill={`url(#spark-${accent}-${title})`}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MetricCard;
