"use client";

import { useSyncExternalStore } from "react";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";

type ToastType = "success" | "error";
type ToastItem = { id: number; type: ToastType; message: string };

const DURATION_MS = 4000;
const EMPTY: ToastItem[] = [];
const listeners = new Set<() => void>();
let items = EMPTY;
let nextId = 0;

function update(next: ToastItem[]) {
  items = next;
  listeners.forEach((listener) => listener());
}

function show(type: ToastType, message: string) {
  const id = ++nextId;
  update([...items, { id, type, message }]);
  setTimeout(() => update(items.filter((item) => item.id !== id)), DURATION_MS);
}

export const toast = {
  success: (message: string) => show("success", message),
  error: (message: string) => show("error", message),
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function Toaster() {
  const toasts = useSyncExternalStore(subscribe, () => items, () => EMPTY);

  return (
    <div className="fixed right-4 top-4 z-60 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
      {toasts.map(({ id, type, message }) => (
        <div
          key={id}
          role={type === "error" ? "alert" : "status"}
          className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 text-sm font-medium text-ink shadow-md"
        >
          {type === "error" ? (
            <FiAlertCircle size={20} aria-hidden className="shrink-0 text-danger" />
          ) : (
            <FiCheckCircle size={20} aria-hidden className="shrink-0 text-success" />
          )}
          {message}
        </div>
      ))}
    </div>
  );
}