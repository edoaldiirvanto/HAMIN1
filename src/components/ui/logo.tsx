import React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "dark" | "light";
  iconOnly?: boolean;
  withTagline?: boolean;
  href?: string;
}

export function Logo({
  className,
  size = "md",
  variant = "dark",
  iconOnly = false,
  withTagline = false,
  href = "/",
}: LogoProps) {
  const isLight = variant === "light";

  // Height configurations that keep natural aspect ratio & provide great readability across devices
  // Aspect ratio horizontal SVG is 740:200 (~3.7:1)
  const heightConfig = {
    sm: { h: 36, iconSize: 32 },
    md: { h: 44, iconSize: 40 },
    lg: { h: 54, iconSize: 48 },
    xl: { h: 64, iconSize: 58 },
  };

  const { h, iconSize } = heightConfig[size] || heightConfig.md;

  const content = iconOnly ? (
    <div
      className={cn(
        "relative flex items-center justify-center flex-shrink-0 transition-opacity hover:opacity-90 select-none",
        isLight && "brightness-0 invert drop-shadow-sm",
        className
      )}
      style={{ width: iconSize, height: iconSize }}
    >
      <Image
        src="/assets/looop-icon.svg"
        alt="Looop Logo Icon"
        width={iconSize}
        height={iconSize}
        priority
        className="w-full h-full object-contain"
      />
    </div>
  ) : (
    <div
      className={cn(
        "relative inline-flex items-center select-none transition-opacity hover:opacity-95",
        isLight && "brightness-0 invert drop-shadow-sm",
        className
      )}
      style={{ height: h, width: "auto" }}
    >
      <Image
        src="/assets/looop-logo-horizontal.svg"
        alt="Looop - Connecting Waste, Creating Value."
        width={h * 3.7}
        height={h}
        priority
        className="h-full w-auto object-contain"
      />
    </div>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center focus:outline-none focus:ring-2 focus:ring-looop-secondary focus:ring-offset-2 rounded-md"
      aria-label="Looop Homepage"
    >
      {content}
    </Link>
  );
}
