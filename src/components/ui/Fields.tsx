"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CaretDownIcon, CheckIcon, WarningIcon } from "./icons";

export const fieldClass = (error?: boolean) =>
  cn(
    "block w-full min-h-12 rounded-lg border bg-surface-2/50 px-4 text-[16px] text-fg placeholder:text-muted transition-colors duration-200",
    error ? "border-danger" : "border-line-strong hover:border-fg focus:border-fg",
  );

interface ShellProps {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

function Shell({ label, id, error, hint, optional, className, children }: ShellProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between gap-3 text-[13px] font-semibold uppercase tracking-[0.1em]">
        <span>{label}</span>
        {optional && <span className="label font-normal normal-case tracking-normal text-muted">Optional</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-muted">
          {hint}
        </p>
      )}
      <p id={`${id}-err`} role={error ? "alert" : undefined} className={cn("flex items-start gap-1.5 text-[13px] text-danger", error ? "mt-1.5" : "hidden")}>
        {error && (
          <>
            <WarningIcon size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </>
        )}
      </p>
    </div>
  );
}

type Common = { label: string; error?: string; hint?: string; optional?: boolean; wrapperClassName?: string };

export function TextField({ label, error, hint, optional, wrapperClassName, className, id: idProp, ...rest }: Common & ComponentProps<"input">) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Shell label={label} id={id} error={error} hint={hint} optional={optional} className={wrapperClassName}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        required={rest.required}
        className={cn(fieldClass(!!error), className)}
        {...rest}
      />
    </Shell>
  );
}

export function TextArea({ label, error, hint, optional, wrapperClassName, className, id: idProp, ...rest }: Common & ComponentProps<"textarea">) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Shell label={label} id={id} error={error} hint={hint} optional={optional} className={wrapperClassName}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        className={cn(fieldClass(!!error), "min-h-32 py-3 leading-relaxed", className)}
        {...rest}
      />
    </Shell>
  );
}

export function SelectField({
  label,
  error,
  hint,
  optional,
  wrapperClassName,
  className,
  id: idProp,
  children,
  ...rest
}: Common & ComponentProps<"select">) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Shell label={label} id={id} error={error} hint={hint} optional={optional} className={wrapperClassName}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
          className={cn(fieldClass(!!error), "appearance-none pr-11", className)}
          {...rest}
        >
          {children}
        </select>
        <CaretDownIcon size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" />
      </div>
    </Shell>
  );
}

export function Checkbox({ label, className, ...rest }: { label: ReactNode } & Omit<ComponentProps<"input">, "type">) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-3 text-[15px]", className)}>
      <span className="relative inline-flex size-5 shrink-0">
        <input
          type="checkbox"
          className="peer absolute inset-0 size-5 cursor-pointer appearance-none border border-line-strong bg-surface-2/50 transition-colors checked:border-fg checked:bg-fg hover:border-fg"
          {...rest}
        />
        <CheckIcon
          size={14}
          weight="bold"
          className="pointer-events-none absolute inset-0 m-auto text-bg opacity-0 transition-opacity peer-checked:opacity-100"
        />
      </span>
      <span>{label}</span>
    </label>
  );
}
