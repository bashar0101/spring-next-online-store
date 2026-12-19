"use client";

import { Search } from "lucide-react";

export function SearchBox({ value, label, onSearch }: { value: string; label: string; onSearch: (value: string) => void }) {
  return (
    // key: when the URL changes (back button, link), show the new text
    <form
      key={value}
      role="search"
      className="relative w-full sm:w-80"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(String(new FormData(event.currentTarget).get("search")).trim());
      }}
    >
      <Search size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-soft" />
      <input
        name="search"
        type="search"
        defaultValue={value}
        aria-label={label}
        placeholder={label}
        maxLength={100}
        onChange={(event) => event.target.value === "" && value !== "" && onSearch("")}
        className="w-full rounded-xl border border-line bg-card py-2.5 pl-10 pr-3 placeholder:text-soft"
      />
    </form>
  );
}

type SelectProps = { value: string; label: string; options: Record<string, string>; onChange: (value: string) => void };

export function FilterSelect({ value, label, options, onChange }: SelectProps) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="min-h-11 rounded-xl border border-line bg-card px-3">
      {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  );
}

export const th = "px-4 py-3 text-left font-medium text-soft first:pl-5 last:pr-5";
export const td = "px-4 py-3 first:pl-5 last:pr-5";
