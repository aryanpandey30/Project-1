import React from "react";
import { Search, X } from "lucide-react";

const SearchInput = ({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  shortcutHint,
}) => {
  return (
    <div className={`relative w-full ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-muted)]">
        <Search size={14} strokeWidth={1.5} />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-9 py-2 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[10px] text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)] focus:outline-none focus:border-[var(--accent-ink)] focus:ring-2 focus:ring-[var(--accent-soft)] transition-all"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      ) : (
        shortcutHint && (
          <div className="absolute inset-y-0 right-0 pr-3 hidden sm:flex items-center pointer-events-none">
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-overlay)] border border-[var(--border-strong)] border-b-2 rounded-[6px]">
              {shortcutHint}
            </kbd>
          </div>
        )
      )}
    </div>
  );
};

export default SearchInput;
