"use client";

import { cn } from "@/lib/utils";
import { MAX_QTY } from "@/lib/stores";
import { MinusIcon, PlusIcon } from "./icons";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = MAX_QTY,
  label = "Quantity",
  className,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex items-center border border-line-strong", className)}>
      <button
        type="button"
        aria-label={`Decrease ${label.toLowerCase()}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="flex size-11 items-center justify-center transition-colors hover:bg-surface-2 disabled:opacity-35 disabled:hover:bg-transparent"
      >
        <MinusIcon size={16} />
      </button>
      <output aria-live="polite" className="w-9 text-center text-[15px] font-medium tabular-nums">
        {value}
      </output>
      <button
        type="button"
        aria-label={`Increase ${label.toLowerCase()}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="flex size-11 items-center justify-center transition-colors hover:bg-surface-2 disabled:opacity-35 disabled:hover:bg-transparent"
      >
        <PlusIcon size={16} />
      </button>
    </div>
  );
}
