import Image from "next/image";
import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";
import { BrandMark } from "./BrandMark";

/**
 * The store logo. Renders your artwork when `brand.logo.src` is set (with an
 * optional light-theme variant in `srcLight`), otherwise a text wordmark.
 * Used by the header, mobile menu, footer and checkout — change it in one
 * place (src/config/brand.ts).
 */
export function Logo({ className, markSize = 22 }: { className?: string; markSize?: number }) {
  const { logo, name } = brand;

  if (logo.src) {
    const size = { height: logo.displayHeight, width: "auto" } as const;
    return (
      <span className={cn("inline-flex items-center", className)}>
        <Image
          src={logo.src}
          alt={name}
          width={logo.width}
          height={logo.height}
          unoptimized
          priority
          style={size}
          className={cn("block max-h-[46px] lg:max-h-none", logo.srcLight && "[[data-theme=light]_&]:hidden")}
        />
        {logo.srcLight && (
          <Image
            src={logo.srcLight}
            alt={name}
            width={logo.width}
            height={logo.height}
            unoptimized
            style={size}
            className="hidden max-h-[46px] lg:max-h-none [[data-theme=light]_&]:block"
          />
        )}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5 text-fg", className)} aria-label={name} role="img">
      {logo.showMark && <BrandMark size={markSize} />}
      <span aria-hidden="true" className="display text-[26px] leading-none tracking-[0.06em]">
        {logo.wordmark}
      </span>
    </span>
  );
}
