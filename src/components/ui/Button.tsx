import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "inverse";
type Size = "md" | "lg" | "sm";

const base =
  "group relative inline-flex select-none items-center justify-center gap-2.5 overflow-hidden rounded-full whitespace-nowrap font-semibold uppercase tracking-[0.12em] transition-[color,background-color,border-color,opacity,transform] duration-300 ease-out-expo active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45";

const variants: Record<Variant, string> = {
  primary: "border border-fg bg-fg text-bg hover:text-fg",
  secondary: "border border-line-strong bg-transparent text-fg hover:border-fg hover:text-bg",
  ghost: "text-fg hover:bg-surface-2",
  accent: "bg-accent text-on-accent hover:bg-fg hover:text-bg",
  /** For use on top of an accent-colored surface. */
  inverse: "bg-on-accent text-accent hover:bg-fg hover:text-bg",
};

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-4 text-[12px]",
  md: "min-h-12 px-6 text-[13px]",
  lg: "min-h-14 px-8 text-[13px]",
};

/** Slide-up fill on hover: primary flips to an outlined button, secondary flips to solid. */
const fillBase = "absolute inset-0 z-0 translate-y-full transition-transform duration-500 ease-out-expo group-hover:translate-y-0 group-focus-visible:translate-y-0";
const fills: Partial<Record<Variant, string>> = { primary: "bg-bg", secondary: "bg-fg" };

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  full?: boolean;
}

type ButtonProps = CommonProps & Omit<ComponentProps<"button">, "className" | "children"> & { href?: undefined };
type LinkProps = CommonProps & Omit<ComponentProps<typeof Link>, "className" | "children">;

export function Button(props: ButtonProps | LinkProps) {
  const { variant = "primary", size = "md", className, children, full, ...rest } = props;
  const classes = cn(base, variants[variant], sizes[size], full && "w-full", className);
  const withFill = variant === "primary" || variant === "secondary";
  const inner = (
    <>
      {withFill && <span aria-hidden="true" className={cn(fillBase, fills[variant])} />}
      <span className="relative z-10 inline-flex items-center justify-center gap-2.5">{children}</span>
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    return (
      <Link className={classes} {...(rest as Omit<LinkProps, keyof CommonProps>)}>
        {inner}
      </Link>
    );
  }
  const { type = "button", ...btn } = rest as Omit<ButtonProps, keyof CommonProps>;
  return (
    <button type={type} className={classes} {...btn}>
      {inner}
    </button>
  );
}

/** Square icon-only button with a 44px+ hit area. Always pass `label`. */
export function IconButton({
  label,
  className,
  children,
  ...rest
}: { label: string; className?: string; children: ReactNode } & Omit<ComponentProps<"button">, "className" | "children" | "aria-label">) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center justify-center text-fg transition-colors duration-200 hover:bg-surface-2 active:scale-95",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Underlined text link with an animated rule. */
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-fg",
        className,
      )}
    >
      <span className="relative">
        {children}
        <span aria-hidden="true" className="absolute -bottom-1 left-0 h-px w-full origin-left bg-current transition-transform duration-500 ease-out-expo group-hover:scale-x-[0.35]" />
      </span>
    </Link>
  );
}
