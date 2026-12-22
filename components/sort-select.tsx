"use client";

export function SortSelect({ value, label, options }: { value: string; label: string; options: { value: string; label: string }[] }) {
  return (
    <label className="grid gap-1 text-sm font-extrabold">
      {label}
      <select name="sort" defaultValue={value} className="rounded-full border-2 border-ink bg-card px-3 py-2" onChange={(event) => event.currentTarget.form?.requestSubmit()}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
