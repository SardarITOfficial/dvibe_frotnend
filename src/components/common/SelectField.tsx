"use client";

import { Select } from "@/components/ui/Select";

type SelectFieldProps = {
  name: string;
  label: string;
  options: { label: string; value: string }[];
  defaultValue: string;
  onChange: () => void;
};

export default function SelectField({
  name,
  label,
  options,
  defaultValue,
  onChange,
}: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-charcoal">{label}</span>
      <Select
        variant="field"
        name={name}
        aria-label={label}
        options={options}
        defaultValue={defaultValue}
        onChange={onChange}
      />
    </div>
  );
}