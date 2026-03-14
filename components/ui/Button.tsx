"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          {
            primary:
              "bg-sky-500 text-white hover:bg-sky-600 focus-visible:ring-sky-500",
            secondary:
              "bg-[#1a2540] text-[#c8d6e5] border border-[#263554] hover:bg-[#263554] focus-visible:ring-[#263554]",
            ghost:
              "text-[#c8d6e5] hover:bg-[#1a2540] hover:text-white focus-visible:ring-[#263554]",
            danger:
              "bg-red-500 text-white hover:bg-red-600 focus-visible:ring-red-500",
          }[variant],
          {
            sm: "h-8 px-3 text-xs",
            md: "h-9 px-4 text-sm",
            lg: "h-11 px-6 text-base",
          }[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
