import { Button } from "@/components/ui/Button";

type FilterOption<V extends string> = { value: V; label: string };

type PartnerFilterChipsProps<V extends string> = {
  options: FilterOption<V>[];
  value: V;
  onChange: (value: V) => void;
};

export default function PartnerFilterChips<V extends string>({
  options,
  value,
  onChange,
}: PartnerFilterChipsProps<V>) {
  return (
    <div
      role="group"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      {options.map((option) => {
        const isActive = option.value === value;

        return (
          <Button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            className={`shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              isActive
                ? "border border-accent bg-accent-soft text-accent"
                : "border border-border bg-background text-ink hover:bg-accent-soft"
            }`}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}