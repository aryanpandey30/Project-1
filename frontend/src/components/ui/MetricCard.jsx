import React, { useEffect, useState, useRef } from "react";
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
      className={`inline-flex items-center gap-1 text-xs font-mono font-medium tabular-nums ${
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
      <span>
        {isPositive ? "+" : ""}
        {num.toFixed(1)}
        {suffix}
      </span>
      {label && (
        <span className="font-sans text-[var(--text-muted)] font-normal ml-0.5">
          {label}
        </span>
      )}
    </span>
  );
};

/**
 * Animated count-up on first view (900ms ease-out), rendering ₹ smaller & raised.
 */
const FormattedMetricValue = ({ displayValue, numericValue, formatter }) => {
  const [current, setCurrent] = useState(() =>
    numericValue !== undefined && numericValue !== null ? 0 : null
  );

  useEffect(() => {
    if (numericValue === undefined || numericValue === null || Number.isNaN(Number(numericValue))) {
      return;
    }
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const target = Number(numericValue);
    if (prefersReduced) {
      setCurrent(target);
      return;
    }

    const duration = 900;
    const start = performance.now();
    let rafId;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(target * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setCurrent(target);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [numericValue]);

  const rawText =
    numericValue !== undefined && formatter && current !== null
      ? formatter(current)
      : displayValue;

  if (typeof rawText === "string" && rawText.startsWith("₹")) {
    return (
      <>
        <span className="text-[0.55em] font-sans font-medium align-top mr-1 text-[var(--text-secondary)] relative top-[0.2em]">
          ₹
        </span>
        <span>{rawText.slice(1)}</span>
      </>
    );
  }

  return <>{rawText}</>;
};

const ACCENT_HEX = {
  violet: "#8B7CFF",
  cyan: "#C6F432",
  emerald: "#34D399",
  amber: "#FFB347",
  rose: "#FF6B7A",
  blue: "#38BDF8",
  sky: "#38BDF8",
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
  const strokeHex = ACCENT_HEX[accent] || ACCENT_HEX.cyan;
  const isPrimary = priority === "primary";
  const cardRef = useRef(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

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
          background: `radial-gradient(240px circle at ${spot.x}% ${spot.y}%, rgba(198, 244, 50, 0.075), transparent 70%)`,
        }}
      />

      {/* Luminous accent aura behind hero KPI number */}
      {isPrimary && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-8 w-44 h-44 rounded-full blur-2xl opacity-18"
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
            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--accent-ink)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              LIVE
            </span>
          )}
        </div>

        {/* Big Numeral */}
        <div className="mt-3 flex items-baseline gap-2.5 flex-wrap">
          <h3
            className={`tabular-nums tracking-tight text-[var(--text-primary)] ${
              isPrimary
                ? "font-display text-3xl sm:text-[34px] leading-none"
                : "font-semibold text-2xl leading-tight"
            }`}
          >
            <FormattedMetricValue
              displayValue={value}
              numericValue={numericValue}
              formatter={formatter}
            />
          </h3>
          {trend !== undefined && <MetricTrend value={trend} label={trendLabel} />}
        </div>

        {/* Subtitle + Live Sparkline with pulsing end-dot */}
        <div className="mt-3.5 flex items-end justify-between gap-3">
          {subtitle ? (
            <p className="text-xs text-[var(--text-muted)] leading-snug truncate">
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
                      <stop offset="0%" stopColor={strokeHex} stopOpacity={0.34} />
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
                          <circle
                            cx={cx}
                            cy={cy}
                            r={5}
                            fill={strokeHex}
                            opacity={0.28}
                          />
                          <circle
                            cx={cx}
                            cy={cy}
                            r={2.5}
                            fill={strokeHex}
                          />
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
