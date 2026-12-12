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
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#69758D]">
        <Search size={15} />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-9 py-2 bg-[#0D1222] border border-white/[0.085] rounded-[10px] text-sm text-[#F4F5FF] placeholder-[#69758D] focus:outline-none focus:border-[#7957FF]/60 focus:ring-2 focus:ring-[#7957FF]/20 transition-all"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#69758D] hover:text-[#F4F5FF] transition-colors cursor-pointer"
        >
          <X size={14} />
        </button>
      ) : (
        shortcutHint && (
          <div className="absolute inset-y-0 right-0 pr-3 hidden sm:flex items-center pointer-events-none">
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-[#69758D] bg-white/[0.04] border border-white/[0.08] rounded">
              {shortcutHint}
            </kbd>
          </div>
        )
      )}
    </div>
  );
};

export default SearchInput;
