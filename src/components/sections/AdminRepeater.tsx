"use client";

import { FiPlus, FiTrash2 } from "react-icons/fi";

import FormSection from "@/components/common/FormSection";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type RepeaterField<Row> = { key: keyof Row & string; label: string };

type AdminRepeaterProps<Row extends Record<string, string>> = {
  title: string;
  addLabel: string;
  removeLabel: string;
  fields: RepeaterField<Row>[];
  rows: Row[];
  emptyRow: Row;
  error?: string;
  onChange: (rows: Row[]) => void;
};

const INPUT_CLASSES =
  "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none placeholder:text-subtle focus:border-accent sm:[&:last-child:nth-child(odd)]:col-span-2";

export default function AdminRepeater<Row extends Record<string, string>>({
  title,
  addLabel,
  removeLabel,
  fields,
  rows,
  emptyRow,
  error,
  onChange,
}: AdminRepeaterProps<Row>) {
  function updateRow(index: number, key: keyof Row & string, value: string) {
    onChange(
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [key]: value } : row,
      ),
    );
  }

  return (
    <FormSection title={title}>
      {rows.map((row, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-xl bg-card p-3 sm:p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(({ key, label }) => (
              <Input
                key={key}
                value={row[key]}
                placeholder={label}
                aria-label={`${title} ${index + 1}: ${label}`}
                className={INPUT_CLASSES}
                onChange={(event) => updateRow(index, key, event.target.value)}
              />
            ))}
          </div>
          <Button
            type="button"
            variant="soft"
            size="sm"
            className="self-end"
            aria-label={`${removeLabel} ${index + 1}`}
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
          >
            <FiTrash2 size={14} aria-hidden />
            {removeLabel}
          </Button>
        </div>
      ))}

      <Button
        type="button"
        variant="soft"
        size="sm"
        className="self-start"
        onClick={() => onChange([...rows, emptyRow])}
      >
        <FiPlus size={14} aria-hidden />
        {addLabel}
      </Button>

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </FormSection>
  );
}