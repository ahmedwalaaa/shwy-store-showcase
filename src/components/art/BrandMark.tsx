import { cn } from "@/lib/utils";

/**
 * PLACEHOLDER SYMBOL — a split circle. Used in the logo lockup and as a print
 * graphic on the placeholder product art. Delete / replace freely: the logo
 * itself is swapped through `brand.logo.src` in src/config/brand.ts.
 */
export function MarkShapes() {
  return (
    <>
      <path d="M3 11A9 9 0 0 1 21 11Z" transform="translate(2.2 0)" />
      <path d="M3 13A9 9 0 0 0 21 13Z" transform="translate(-2.2 0)" />
    </>
  );
}

export function BrandMark({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <MarkShapes />
    </svg>
  );
}
