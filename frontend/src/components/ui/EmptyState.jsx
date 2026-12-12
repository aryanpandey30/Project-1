import React from "react";

const ObservatoryEmptyIllustration = ({ accentColor = "#C6F432" }) => (
  <svg
    viewBox="0 0 120 76"
    className="w-28 h-[72px] mb-3"
    aria-hidden="true"
  >
    <circle
      cx="60"
      cy="38"
      r="28"
      fill="none"
      stroke="currentColor"
      strokeOpacity="0.12"
      strokeWidth="1"
      strokeDasharray="3 3"
    />
    <circle
      cx="60"
      cy="38"
      r="18"
      fill="none"
      stroke="currentColor"
      strokeOpacity="0.18"
      strokeWidth="1"
    />
    <path
      d="M24 52 L44 38 L58 43 L76 26 L94 31"
      fill="none"
      stroke={accentColor}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity="0.85"
    />
    <circle cx="76" cy="26" r="3" fill={accentColor} />
    <circle cx="44" cy="38" r="2" fill="currentColor" fillOpacity="0.45" />
    <circle cx="94" cy="31" r="2" fill="currentColor" fillOpacity="0.45" />
  </svg>
);

const EmptyState = ({
  icon: Icon,
  title = "Nothing queued here yet",
  description = "Adjust active filters or add new records to populate this view.",
  action,
  compact = false,
  accent = "violet",
}) => {
  const accentColors = {
    violet: "#8B7CFF",
    cyan: "#C6F432",
    emerald: "#34D399",
    amber: "#FFB347",
    blue: "#38BDF8",
    sky: "#38BDF8",
    rose: "#FF6B7A",
  };

  const hex = accentColors[accent] || "#C6F432";

  return (
    <div
      className={`flex flex-col items-center justify-center text-center rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-raised)]/60 text-[var(--text-primary)] ${
        compact ? "py-7 px-5" : "py-12 px-6"
      }`}
    >
      {compact ? (
        Icon && (
          <div className="mb-2.5 p-2.5 rounded-[10px] bg-[var(--bg-overlay)] border border-[var(--border-subtle)]">
            <Icon size={18} strokeWidth={1.5} style={{ color: hex }} />
          </div>
        )
      ) : (
        <ObservatoryEmptyIllustration accentColor={hex} />
      )}

      <h4 className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">
        {title}
      </h4>
      {description && (
        <p className="text-xs text-[var(--text-secondary)] mt-1.5 max-w-md leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default EmptyState;
