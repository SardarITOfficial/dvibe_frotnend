"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useLocale } from "next-intl";
import { FiCalendar, FiChevronLeft, FiChevronRight } from "react-icons/fi";

import { useClickOutside } from "@/hooks/useClickOutside";

type DatePickerProps = {
  id: string;
  label: string;
  hint: string;
  placeholder: string;
  clearLabel: string;
  previousLabel: string;
  nextLabel: string;
  value: string;
  onChange: (value: string) => void;
};

const KEY_STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

const NAV_CLASSES =
  "flex size-9 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-accent-soft hover:text-accent";

const toKey = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const fromKey = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export function DatePicker({
  id,
  label,
  hint,
  placeholder,
  clearLabel,
  previousLabel,
  nextLabel,
  value,
  onChange,
}: DatePickerProps) {
  const locale = useLocale();
  const language = locale === "kea" ? "pt" : locale;
  const [isOpen, setIsOpen] = useState(false);
  const [focused, setFocused] = useState(() => new Date());
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const shouldFocus = useRef(false);

  const close = useCallback(() => setIsOpen(false), []);
  useClickOutside(containerRef, close);

  useEffect(() => {
    if (!isOpen || !shouldFocus.current) return;

    shouldFocus.current = false;
    containerRef.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${toKey(focused)}"]`)
      ?.focus();
  }, [isOpen, focused]);

  const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(language, options).format(date);

  const year = focused.getFullYear();
  const month = focused.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, month + 1, 0).getDate();
  const todayKey = toKey(new Date());
  const todayLabel = new Intl.RelativeTimeFormat(language, {
    numeric: "auto",
  }).format(0, "day");

  function toggle() {
    if (!isOpen) {
      setFocused(value ? fromKey(value) : new Date());
      shouldFocus.current = true;
    }
    setIsOpen(!isOpen);
  }

  function select(next: string) {
    onChange(next);
    close();
    triggerRef.current?.focus();
  }

  function handleGridKey(event: KeyboardEvent) {
    const step = KEY_STEPS[event.key];
    if (!step) return;

    event.preventDefault();
    shouldFocus.current = true;
    setFocused((current) => addDays(current, step));
  }

  return (
    <div
      ref={containerRef}
      className="relative flex w-full flex-col gap-1 sm:w-72"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen) return;
        close();
        triggerRef.current?.focus();
      }}
    >
      <span id={`${id}-label`} className="text-sm font-medium text-charcoal">
        {label}
      </span>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-labelledby={`${id}-label ${id}`}
        aria-describedby={`${id}-hint`}
        className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl border bg-background px-4 text-left text-sm font-semibold transition-colors hover:border-accent ${
          isOpen ? "border-accent" : "border-border"
        } ${value ? "text-ink" : "text-muted"}`}
        onClick={toggle}
      >
        <FiCalendar size={18} aria-hidden className="shrink-0 text-accent" />
        {value
          ? format(fromKey(value), {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : placeholder}
      </button>
      <p id={`${id}-hint`} className="text-xs text-muted">
        {hint}
      </p>

      {isOpen && (
        <div
          role="dialog"
          aria-label={label}
          className="absolute left-0 top-19 z-50 w-full min-w-64 rounded-2xl border border-border bg-background p-3 shadow-md xl:left-auto xl:right-0"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label={previousLabel}
              className={NAV_CLASSES}
              onClick={() => setFocused(new Date(year, month - 1, 1))}
            >
              <FiChevronLeft size={18} aria-hidden />
            </button>
            <p aria-live="polite" className="text-sm font-bold text-ink">
              {format(focused, { month: "long", year: "numeric" })}
            </p>
            <button
              type="button"
              aria-label={nextLabel}
              className={NAV_CLASSES}
              onClick={() => setFocused(new Date(year, month + 1, 1))}
            >
              <FiChevronRight size={18} aria-hidden />
            </button>
          </div>

          <div
            aria-hidden
            className="mt-2 grid grid-cols-7 text-center text-xs font-medium text-subtle"
          >
            {Array.from({ length: 7 }, (_, index) => (
              <span key={index} className="py-2">
                {format(new Date(2024, 0, 1 + index), { weekday: "narrow" })}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1" onKeyDown={handleGridKey}>
            {Array.from({ length: dayCount }, (_, index) => {
              const date = new Date(year, month, index + 1);
              const key = toKey(date);
              const isSelected = key === value;

              return (
                <button
                  key={key}
                  type="button"
                  data-date={key}
                  tabIndex={index + 1 === focused.getDate() ? 0 : -1}
                  aria-label={format(date, { dateStyle: "full" })}
                  aria-pressed={isSelected}
                  aria-current={key === todayKey ? "date" : undefined}
                  style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
                  className={`aspect-square cursor-pointer rounded-full text-sm font-medium transition-colors ${
                    isSelected
                      ? "bg-accent text-background"
                      : key === todayKey
                        ? "border border-accent text-accent hover:bg-accent-soft"
                        : "text-ink hover:bg-accent-soft"
                  }`}
                  onClick={() => select(key)}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex justify-between border-t border-border pt-3 text-sm font-semibold">
            <button
              type="button"
              className="cursor-pointer text-muted hover:text-ink"
              onClick={() => select("")}
            >
              {clearLabel}
            </button>
            <button
              type="button"
              className="cursor-pointer capitalize text-accent hover:opacity-80"
              onClick={() => select(todayKey)}
            >
              {todayLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}