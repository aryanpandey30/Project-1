import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area } from "recharts";
import { Money, Num, Units, Percent, Delta } from "./Display";

export const MetricTrend = ({ value, suffix = "%", label }) => {
  if (value === undefined || value === null || Number.isNaN(Number(value))) return null;
  const num = Number(value);
  const isPositive = num > 0;
  const isNegative = num < 0;

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium num ${
        isPositive
          ? "text-[var(--status-healthy)]"
          : isNegative
          ? "text-[var(--status-critical)]"
          : "text-[var(--text-secondary)]"
      }`}
    >
      {isPositive ? (
        <TrendingUp size={12} strokeWidth={1.75} />
      ) : isNegative ? (
        <TrendingDown size={12} strokeWidth={1.75} />
      ) : (
        <Minus size={12} strokeWidth={1.75} />
      )}
      <Delta value={num} suffix={suffix} />
      {label && (
        <span className="font-sans text-[var(--text-muted)] font-normal ml-0.5">
          {label}
        </span>
      )}
    </span>
  );
};

/**
 * Hardened count-up hook:
 * - Animates raw number (0 -> target) on 900ms ease-out
 * - Does NOT re-animate if target is unchanged on re-render
 * - Final frame equals exact target
 * - Skips animation under prefers-reduced-motion
 */
function useCountUp(numericValue, enabled = true) {
  const hasNumeric =
    enabled &&
    numericValue !== undefined &&
    numericValue !== null &&
    Number.isFinite(Number(numericValue));

  const target = hasNumeric ? Number(numericValue) : null;
  const completedTargetRef = useRef(null);
  const currentNumRef = useRef(0);
  const [displayNum, setDisplayNum] = useState(() => {
    if (!hasNumeric) return null;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      currentNumRef.current = target;
      return target;
    }
    return 0;
  });

  useEffect(() => {
    if (!hasNumeric) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      completedTargetRef.current = target;
      currentNumRef.current = target;
      setDisplayNum(target);
      return;
    }

    // Do not re-animate once this exact target value has already completed
    if (completedTargetRef.current === target) {
      setDisplayNum(target);
      return;
    }

    const from = currentNumRef.current;
    const duration = 900;
    const start = performance.now();
    let rafId;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (target - from) * eased;
      currentNumRef.current = next;
      setDisplayNum(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        completedTargetRef.current = target;
        currentNumRef.current = target;
        setDisplayNum(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [hasNumeric, target]);

  return displayNum;
}

const ACCENT_HEX = {
  violet: "#8B7CFF",
  cyan: "var(--accent-ink)",
  emerald: "var(--status-healthy)",
  amber: "var(--status-low)",
  rose: "var(--status-critical)",
  blue: "var(--status-overstock)",
  sky: "var(--status-overstock)",
};

const MetricCard = ({
  title,
  value,
  numericValue,
  valueType = "text",
  signed = false,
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
  const strokeHex = ACCENT_HEX[accent] || ACCENT_HEX.cyan;
  const isPrimary = priority === "primary";
  const cardRef = useRef(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const animatedNum = useCountUp(numericValue, numericValue !== undefined);
  const effectiveNum = animatedNum !== null ? animatedNum : numericValue;

  const chartData = Array.isArray(sparklineData)
    ? sparklineData.map((v, i) => (typeof v === "object" ? v : { i, v: Number(v || 0) }))
    : null;

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const sparkId = `spark-${String(title || "m").replace(/[^a-zA-Z0-9]/g, "")}`;

  const renderMetricValue = () => {
    if (valueType === "money") {
      return <Money value={effectiveNum} />;
    }
    if (valueType === "int") {
      return <Num value={effectiveNum} />;
    }
    if (valueType === "units") {
      return <Units value={effectiveNum} signed={signed} />;
    }
    if (valueType === "percent") {
      return <Percent value={effectiveNum} signed={signed} />;
    }
    if (effectiveNum !== undefined && effectiveNum !== null && formatter) {
      return formatter(effectiveNum);
    }
    return value;
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      className={`relative overflow-hidden rounded-[14px] p-5 transition-shadow duration-200 ${
        isPrimary ? "hero-kpi-surface" : "surface-raised hover:border-[var(--border-strong)]"
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      {/* Subtle cursor-follow spotlight (~7% opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${spot.x}% ${spot.y}%, var(--accent-soft), transparent 70%)`,
        }}
      />

      {/* Luminous accent aura behind hero KPI number (contained below header) */}
      {isPrimary && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 -left-6 w-40 h-32 rounded-full blur-2xl opacity-15"
          style={{ backgroundColor: strokeHex }}
        />
      )}

      <div className="relative z-10 flex flex-col justify-between h-full">
        {/* Inline micro-label + delicate 1.5px line icon */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {Icon && (
              <Icon
                size={14}
                strokeWidth={1.5}
                className="shrink-0"
                style={{ color: strokeHex }}
              />
            )}
            <p className="micro-label truncate">{title}</p>
          </div>
          {isPrimary && (
            <span className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.06em] uppercase text-[var(--accent-ink)] shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-ink)] animate-pulse" />
              Live
            </span>
          )}
        </div>

        {/* Big Numeral — unified UI sans, lining-nums tabular-nums, width reserved */}
        <div className="mt-3 flex items-baseline gap-2.5 flex-wrap">
          <h3
            className={`num text-[var(--text-primary)] min-w-[3ch] ${
              isPrimary
                ? "text-[34px] sm:text-[40px] leading-[44px] tracking-[-0.02em] font-semibold"
                : "text-[28px] sm:text-[32px] leading-[36px] tracking-[-0.02em] font-semibold"
            }`}
          >
            {renderMetricValue()}
          </h3>
          {trend !== undefined && <MetricTrend value={trend} label={trendLabel} />}
        </div>

        {/* Subtitle + Live Sparkline with pulsing end-dot */}
        <div className="mt-3.5 flex items-end justify-between gap-3">
          {subtitle ? (
            <p className="text-xs text-[var(--text-secondary)] leading-snug truncate">
              {subtitle}
            </p>
          ) : (
            <span />
          )}

          {chartData && chartData.length > 1 && (
            <div className="w-24 h-8 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 2, left: 2 }}>
                  <defs>
                    <linearGradient id={sparkId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={strokeHex} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={strokeHex} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey={chartData[0]?.v !== undefined ? "v" : "revenue"}
                    stroke={strokeHex}
                    strokeWidth={1.75}
                    fill={`url(#${sparkId})`}
                    isAnimationActive={false}
                    dot={(props) => {
                      const { cx, cy, index } = props;
                      if (index !== chartData.length - 1 || !cx || !cy) return null;
                      return (
                        <g key={`end-${index}`}>
                          <circle cx={cx} cy={cy} r={5} fill={strokeHex} opacity={0.25} />
                          <circle cx={cx} cy={cy} r={2.5} fill={strokeHex} />
                        </g>
                      );
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MetricCard;
