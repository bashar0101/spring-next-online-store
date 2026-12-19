"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { audienceLabel } from "@/lib/format";

type Props = { search: string; audience: string; sort: string; sortOptions: { value: string; label: string }[] };

export function ShopFilters({ search, audience, sort, sortOptions }: Props) {
  const submit = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => event.target.form?.requestSubmit();

  return (
    <Form action="/shop" className="mb-6 flex flex-wrap items-center gap-3">
      <div className="relative w-full sm:w-72">
        <Search size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-soft" />
        <input name="search" type="search" defaultValue={search} maxLength={80} aria-label="Search perfumes" placeholder="Search perfume or brand"
          className="w-full rounded-xl border border-line bg-card py-2.5 pl-10 pr-3 placeholder:text-soft" />
      </div>
      <fieldset className="flex rounded-xl border border-line bg-card p-1">
        <legend className="sr-only">For whom</legend>
        {Object.entries({ "": "All", ...audienceLabel }).map(([value, label]) => (
          <label key={value} className="cursor-pointer rounded-lg px-3.5 py-1.5 transition-colors hover:bg-muted has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
            <input type="radio" name="audience" value={value} defaultChecked={audience === value} onChange={submit} className="sr-only" />
            {label}
          </label>
        ))}
      </fieldset>
      <select name="sort" aria-label="Sort" defaultValue={sort} onChange={submit} className="min-h-11 rounded-xl border border-line bg-card px-3 sm:ml-auto">
        {sortOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </Form>
  );
}
