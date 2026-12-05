import type { TextareaHTMLAttributes } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...props }: TextareaProps) {
  const classes = [
    "min-h-20 w-full min-w-0 flex-1 resize-y bg-transparent text-sm leading-4.5 text-ink outline-none placeholder:text-subtle",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <textarea className={classes} {...props} />;
}