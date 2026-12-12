import React from "react";
import SearchInput from "../ui/SearchInput";

const SearchBar = ({ value, onChange, placeholder = "Search...", className = "max-w-sm" }) => {
  return (
    <SearchInput
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={className}
    />
  );
};

export default SearchBar;
