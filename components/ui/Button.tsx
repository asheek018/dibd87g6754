"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";

type ButtonProps = {
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  target?: string;
  rel?: string;
  type?: "button" | "submit" | "reset";
  variant?: Variant;
  size?: "md" | "lg";
  className?: string;
  children: React.ReactNode;
  disabled?: boolean;
};

const styles: Record<Variant, { root: string; icon: string }> = {
  // Plum pill with a cream arrow badge
  primary: {
    root: "bg-brand-600 text-cream shadow-[0_10px_30px_-10px_rgba(147,67,108,0.7),inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-brand-500",
    icon: "bg-cream text-brand-600",
  },
  // Cream pill with a plum arrow badge
  secondary: {
    root: "bg-cream text-brand-700 hover:bg-white",
    icon: "bg-brand-600 text-cream",
  },
  // Outline pill
  ghost: {
    root: "border border-line-strong bg-white/[0.03] text-cream backdrop-blur-md hover:border-brand-300/60 hover:bg-white/[0.06]",
    icon: "bg-white/10 text-cream",
  },
};

export function Button({
  href,
  onClick,
  type = "button",
  variant = "primary",
  size = "md",
  className,
  children,
  disabled,
  target,
  rel,
}: ButtonProps) {
  const s = styles[variant];
  const classes = cn(
    "group relative inline-flex items-center justify-center gap-3 rounded-full font-semibold tracking-tight transition-[background-color,border-color,transform,box-shadow] duration-300 active:scale-[0.98]",
    size === "lg" ? "h-14 pl-7 pr-2 text-base" : "h-12 pl-6 pr-1.5 text-[15px]",
    s.root,
    disabled && "pointer-events-none opacity-50",
    className,
  );

  const content = (
    <>
      <span>{children}</span>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full",
          size === "lg" ? "h-10 w-10" : "h-9 w-9",
          s.icon,
        )}
        aria-hidden="true"
      >
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:-translate-y-5 group-hover:translate-x-5" />
        <ArrowUpRight className="absolute h-4 w-4 -translate-x-5 translate-y-5 transition-transform duration-300 ease-out group-hover:translate-x-0 group-hover:translate-y-0" />
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClick} target={target} rel={rel} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {content}
    </button>
  );
}
