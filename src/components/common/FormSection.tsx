import type { ReactNode } from "react";

type FormSectionProps = {
  title: string;
  children: ReactNode;
};

export default function FormSection({ title, children }: FormSectionProps) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border p-4 sm:p-5">
      <legend className="px-2 text-xs font-semibold uppercase tracking-wider text-subtle">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}