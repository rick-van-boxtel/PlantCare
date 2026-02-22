import { HTMLAttributes } from "react";
import { clsx } from "clsx";

type BadgeVariant = "green" | "gray" | "yellow" | "red";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  gray:  "bg-gray-100  text-gray-600   ring-gray-200",
  yellow:"bg-amber-50  text-amber-700  ring-amber-200",
  red:   "bg-red-50    text-red-700    ring-red-200",
};

export function Badge({
  variant = "gray",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
